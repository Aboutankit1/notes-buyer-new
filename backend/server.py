from fastapi import FastAPI, APIRouter, HTTPException, Depends, UploadFile, File, Form, Request
from fastapi.responses import FileResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict
import uuid
from datetime import datetime, timezone
import bcrypt
import jwt
from emergentintegrations.payments.stripe.checkout import StripeCheckout, CheckoutSessionResponse, CheckoutStatusResponse, CheckoutSessionRequest
import aiofiles

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Config
JWT_SECRET = os.environ.get('JWT_SECRET', 'notemarket_secret_key')
JWT_ALGORITHM = "HS256"

# Stripe Config
STRIPE_API_KEY = os.environ.get('STRIPE_API_KEY')

# Upload directory
UPLOAD_DIR = ROOT_DIR / 'uploads'
UPLOAD_DIR.mkdir(exist_ok=True)

# Create the main app
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# ============== MODELS ==============

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str
    role: str = "student"  # "admin" or "student"

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    role: str

class TokenResponse(BaseModel):
    token: str
    user: UserResponse

class CourseCreate(BaseModel):
    title: str
    description: str
    price: float
    thumbnail_url: Optional[str] = None

class CourseUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    thumbnail_url: Optional[str] = None

class CourseResponse(BaseModel):
    id: str
    title: str
    description: str
    price: float
    thumbnail_url: Optional[str] = None
    created_at: str
    admin_id: str
    topics_count: int = 0
    notes_count: int = 0

class TopicCreate(BaseModel):
    title: str
    description: Optional[str] = None
    course_id: str

class TopicResponse(BaseModel):
    id: str
    title: str
    description: Optional[str] = None
    course_id: str
    created_at: str
    notes_count: int = 0

class PDFNoteResponse(BaseModel):
    id: str
    title: str
    filename: str
    topic_id: str
    course_id: str
    file_size: int
    created_at: str

class PurchaseResponse(BaseModel):
    id: str
    user_id: str
    course_id: str
    amount: float
    status: str
    purchased_at: str

class CheckoutRequest(BaseModel):
    course_id: str
    origin_url: str

# ============== AUTH HELPERS ==============

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode(), hashed.encode())

def create_token(user_id: str, role: str) -> str:
    payload = {
        "user_id": user_id,
        "role": role,
        "exp": datetime.now(timezone.utc).timestamp() + 86400 * 7  # 7 days
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(request: Request) -> dict:
    auth_header = request.headers.get("Authorization")
    if not auth_header or not auth_header.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    token = auth_header.split(" ")[1]
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user = await db.users.find_one({"id": payload["user_id"]}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def require_admin(request: Request) -> dict:
    user = await get_current_user(request)
    if user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return user

# ============== AUTH ROUTES ==============

@api_router.post("/auth/register", response_model=TokenResponse)
async def register(user_data: UserCreate):
    existing = await db.users.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_id = str(uuid.uuid4())
    user_doc = {
        "id": user_id,
        "email": user_data.email,
        "name": user_data.name,
        "password": hash_password(user_data.password),
        "role": user_data.role,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.users.insert_one(user_doc)
    
    token = create_token(user_id, user_data.role)
    return TokenResponse(
        token=token,
        user=UserResponse(id=user_id, email=user_data.email, name=user_data.name, role=user_data.role)
    )

@api_router.post("/auth/login", response_model=TokenResponse)
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user or not verify_password(credentials.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token(user["id"], user["role"])
    return TokenResponse(
        token=token,
        user=UserResponse(id=user["id"], email=user["email"], name=user["name"], role=user["role"])
    )

@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(request: Request):
    user = await get_current_user(request)
    return UserResponse(id=user["id"], email=user["email"], name=user["name"], role=user["role"])

# ============== COURSE ROUTES ==============

@api_router.post("/courses", response_model=CourseResponse)
async def create_course(course: CourseCreate, request: Request):
    admin = await require_admin(request)
    
    course_id = str(uuid.uuid4())
    course_doc = {
        "id": course_id,
        "title": course.title,
        "description": course.description,
        "price": course.price,
        "thumbnail_url": course.thumbnail_url or "https://images.unsplash.com/photo-1616627503062-6c26ed4c73b7?w=400",
        "admin_id": admin["id"],
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.courses.insert_one(course_doc)
    
    return CourseResponse(**course_doc, topics_count=0, notes_count=0)

@api_router.get("/courses", response_model=List[CourseResponse])
async def get_courses():
    courses = await db.courses.find({}, {"_id": 0}).to_list(100)
    result = []
    for course in courses:
        topics_count = await db.topics.count_documents({"course_id": course["id"]})
        notes_count = await db.pdf_notes.count_documents({"course_id": course["id"]})
        result.append(CourseResponse(**course, topics_count=topics_count, notes_count=notes_count))
    return result

@api_router.get("/courses/{course_id}", response_model=CourseResponse)
async def get_course(course_id: str):
    course = await db.courses.find_one({"id": course_id}, {"_id": 0})
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    
    topics_count = await db.topics.count_documents({"course_id": course_id})
    notes_count = await db.pdf_notes.count_documents({"course_id": course_id})
    return CourseResponse(**course, topics_count=topics_count, notes_count=notes_count)

@api_router.put("/courses/{course_id}", response_model=CourseResponse)
async def update_course(course_id: str, course_update: CourseUpdate, request: Request):
    await require_admin(request)
    
    course = await db.courses.find_one({"id": course_id}, {"_id": 0})
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    
    update_data = {k: v for k, v in course_update.model_dump().items() if v is not None}
    if update_data:
        await db.courses.update_one({"id": course_id}, {"$set": update_data})
        course.update(update_data)
    
    topics_count = await db.topics.count_documents({"course_id": course_id})
    notes_count = await db.pdf_notes.count_documents({"course_id": course_id})
    return CourseResponse(**course, topics_count=topics_count, notes_count=notes_count)

@api_router.delete("/courses/{course_id}")
async def delete_course(course_id: str, request: Request):
    await require_admin(request)
    
    result = await db.courses.delete_one({"id": course_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Course not found")
    
    # Delete associated topics and notes
    await db.topics.delete_many({"course_id": course_id})
    await db.pdf_notes.delete_many({"course_id": course_id})
    
    return {"message": "Course deleted"}

@api_router.get("/admin/courses", response_model=List[CourseResponse])
async def get_admin_courses(request: Request):
    admin = await require_admin(request)
    courses = await db.courses.find({"admin_id": admin["id"]}, {"_id": 0}).to_list(100)
    result = []
    for course in courses:
        topics_count = await db.topics.count_documents({"course_id": course["id"]})
        notes_count = await db.pdf_notes.count_documents({"course_id": course["id"]})
        result.append(CourseResponse(**course, topics_count=topics_count, notes_count=notes_count))
    return result

# ============== TOPIC ROUTES ==============

@api_router.post("/topics", response_model=TopicResponse)
async def create_topic(topic: TopicCreate, request: Request):
    await require_admin(request)
    
    course = await db.courses.find_one({"id": topic.course_id})
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    
    topic_id = str(uuid.uuid4())
    topic_doc = {
        "id": topic_id,
        "title": topic.title,
        "description": topic.description,
        "course_id": topic.course_id,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.topics.insert_one(topic_doc)
    
    return TopicResponse(**topic_doc, notes_count=0)

@api_router.get("/courses/{course_id}/topics", response_model=List[TopicResponse])
async def get_topics(course_id: str):
    topics = await db.topics.find({"course_id": course_id}, {"_id": 0}).to_list(100)
    result = []
    for topic in topics:
        notes_count = await db.pdf_notes.count_documents({"topic_id": topic["id"]})
        result.append(TopicResponse(**topic, notes_count=notes_count))
    return result

@api_router.delete("/topics/{topic_id}")
async def delete_topic(topic_id: str, request: Request):
    await require_admin(request)
    
    result = await db.topics.delete_one({"id": topic_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Topic not found")
    
    await db.pdf_notes.delete_many({"topic_id": topic_id})
    return {"message": "Topic deleted"}

# ============== PDF NOTES ROUTES ==============

@api_router.post("/notes/upload", response_model=PDFNoteResponse)
async def upload_note(
    request: Request,
    file: UploadFile = File(...),
    title: str = Form(...),
    topic_id: str = Form(...),
    course_id: str = Form(...)
):
    await require_admin(request)
    
    if not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files allowed")
    
    note_id = str(uuid.uuid4())
    filename = f"{note_id}_{file.filename}"
    file_path = UPLOAD_DIR / filename
    
    content = await file.read()
    async with aiofiles.open(file_path, 'wb') as f:
        await f.write(content)
    
    note_doc = {
        "id": note_id,
        "title": title,
        "filename": filename,
        "topic_id": topic_id,
        "course_id": course_id,
        "file_size": len(content),
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.pdf_notes.insert_one(note_doc)
    
    return PDFNoteResponse(**note_doc)

@api_router.get("/topics/{topic_id}/notes", response_model=List[PDFNoteResponse])
async def get_notes(topic_id: str):
    notes = await db.pdf_notes.find({"topic_id": topic_id}, {"_id": 0}).to_list(100)
    return [PDFNoteResponse(**note) for note in notes]

@api_router.get("/courses/{course_id}/notes", response_model=List[PDFNoteResponse])
async def get_course_notes(course_id: str):
    notes = await db.pdf_notes.find({"course_id": course_id}, {"_id": 0}).to_list(100)
    return [PDFNoteResponse(**note) for note in notes]

@api_router.get("/notes/{note_id}/view")
async def view_note(note_id: str, request: Request):
    user = await get_current_user(request)
    
    note = await db.pdf_notes.find_one({"id": note_id}, {"_id": 0})
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    
    # Check if user has access (admin or purchased)
    if user["role"] != "admin":
        purchase = await db.purchases.find_one({
            "user_id": user["id"],
            "course_id": note["course_id"],
            "status": "completed"
        })
        if not purchase:
            raise HTTPException(status_code=403, detail="Purchase required")
    
    file_path = UPLOAD_DIR / note["filename"]
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File not found")
    
    return FileResponse(file_path, media_type="application/pdf", filename=note["filename"])

@api_router.get("/notes/{note_id}/download")
async def download_note(note_id: str, request: Request):
    user = await get_current_user(request)
    
    note = await db.pdf_notes.find_one({"id": note_id}, {"_id": 0})
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    
    # Check if user has access (admin or purchased)
    if user["role"] != "admin":
        purchase = await db.purchases.find_one({
            "user_id": user["id"],
            "course_id": note["course_id"],
            "status": "completed"
        })
        if not purchase:
            raise HTTPException(status_code=403, detail="Purchase required")
    
    file_path = UPLOAD_DIR / note["filename"]
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File not found")
    
    return FileResponse(
        file_path, 
        media_type="application/pdf", 
        filename=note["title"] + ".pdf",
        headers={"Content-Disposition": f"attachment; filename={note['title']}.pdf"}
    )

@api_router.delete("/notes/{note_id}")
async def delete_note(note_id: str, request: Request):
    await require_admin(request)
    
    note = await db.pdf_notes.find_one({"id": note_id}, {"_id": 0})
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    
    # Delete file
    file_path = UPLOAD_DIR / note["filename"]
    if file_path.exists():
        file_path.unlink()
    
    await db.pdf_notes.delete_one({"id": note_id})
    return {"message": "Note deleted"}

# ============== PURCHASE & PAYMENT ROUTES ==============

@api_router.post("/checkout/create")
async def create_checkout(checkout_data: CheckoutRequest, request: Request):
    user = await get_current_user(request)
    
    course = await db.courses.find_one({"id": checkout_data.course_id}, {"_id": 0})
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    
    # Check if already purchased
    existing = await db.purchases.find_one({
        "user_id": user["id"],
        "course_id": checkout_data.course_id,
        "status": "completed"
    })
    if existing:
        raise HTTPException(status_code=400, detail="Course already purchased")
    
    # Create Stripe checkout session
    host_url = checkout_data.origin_url
    webhook_url = f"{host_url}/api/webhook/stripe"
    
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    
    success_url = f"{host_url}/checkout/success?session_id={{CHECKOUT_SESSION_ID}}"
    cancel_url = f"{host_url}/courses/{checkout_data.course_id}"
    
    checkout_request = CheckoutSessionRequest(
        amount=float(course["price"]),
        currency="usd",
        success_url=success_url,
        cancel_url=cancel_url,
        metadata={
            "course_id": checkout_data.course_id,
            "user_id": user["id"],
            "course_title": course["title"]
        }
    )
    
    session = await stripe_checkout.create_checkout_session(checkout_request)
    
    # Create payment transaction record
    transaction_id = str(uuid.uuid4())
    transaction_doc = {
        "id": transaction_id,
        "session_id": session.session_id,
        "user_id": user["id"],
        "course_id": checkout_data.course_id,
        "amount": float(course["price"]),
        "currency": "usd",
        "status": "pending",
        "payment_status": "initiated",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.payment_transactions.insert_one(transaction_doc)
    
    return {"url": session.url, "session_id": session.session_id}

@api_router.get("/checkout/status/{session_id}")
async def get_checkout_status(session_id: str, request: Request):
    user = await get_current_user(request)
    
    transaction = await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
    if not transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")
    
    # Check with Stripe
    host_url = str(request.base_url).rstrip('/')
    webhook_url = f"{host_url}/api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    
    status = await stripe_checkout.get_checkout_status(session_id)
    
    # Update transaction status
    await db.payment_transactions.update_one(
        {"session_id": session_id},
        {"$set": {"status": status.status, "payment_status": status.payment_status}}
    )
    
    # If payment successful and not already processed
    if status.payment_status == "paid":
        existing_purchase = await db.purchases.find_one({
            "user_id": transaction["user_id"],
            "course_id": transaction["course_id"],
            "status": "completed"
        })
        
        if not existing_purchase:
            purchase_id = str(uuid.uuid4())
            purchase_doc = {
                "id": purchase_id,
                "user_id": transaction["user_id"],
                "course_id": transaction["course_id"],
                "amount": transaction["amount"],
                "session_id": session_id,
                "status": "completed",
                "purchased_at": datetime.now(timezone.utc).isoformat()
            }
            await db.purchases.insert_one(purchase_doc)
    
    return {
        "status": status.status,
        "payment_status": status.payment_status,
        "amount_total": status.amount_total,
        "currency": status.currency
    }

@api_router.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    body = await request.body()
    signature = request.headers.get("Stripe-Signature")
    
    host_url = str(request.base_url).rstrip('/')
    webhook_url = f"{host_url}/api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    
    try:
        webhook_response = await stripe_checkout.handle_webhook(body, signature)
        
        if webhook_response.payment_status == "paid":
            metadata = webhook_response.metadata
            session_id = webhook_response.session_id
            
            # Update transaction
            await db.payment_transactions.update_one(
                {"session_id": session_id},
                {"$set": {"status": "complete", "payment_status": "paid"}}
            )
            
            # Create purchase if not exists
            existing = await db.purchases.find_one({
                "user_id": metadata.get("user_id"),
                "course_id": metadata.get("course_id"),
                "status": "completed"
            })
            
            if not existing:
                purchase_id = str(uuid.uuid4())
                purchase_doc = {
                    "id": purchase_id,
                    "user_id": metadata.get("user_id"),
                    "course_id": metadata.get("course_id"),
                    "amount": float(metadata.get("amount", 0)),
                    "session_id": session_id,
                    "status": "completed",
                    "purchased_at": datetime.now(timezone.utc).isoformat()
                }
                await db.purchases.insert_one(purchase_doc)
        
        return {"status": "success"}
    except Exception as e:
        logging.error(f"Webhook error: {e}")
        return {"status": "error", "message": str(e)}

@api_router.get("/purchases", response_model=List[PurchaseResponse])
async def get_purchases(request: Request):
    user = await get_current_user(request)
    purchases = await db.purchases.find({"user_id": user["id"], "status": "completed"}, {"_id": 0}).to_list(100)
    return [PurchaseResponse(**p) for p in purchases]

@api_router.get("/purchases/check/{course_id}")
async def check_purchase(course_id: str, request: Request):
    user = await get_current_user(request)
    purchase = await db.purchases.find_one({
        "user_id": user["id"],
        "course_id": course_id,
        "status": "completed"
    })
    return {"purchased": purchase is not None}

# ============== STATS ROUTES ==============

@api_router.get("/admin/stats")
async def get_admin_stats(request: Request):
    admin = await require_admin(request)
    
    courses_count = await db.courses.count_documents({"admin_id": admin["id"]})
    
    # Get all course IDs for this admin
    admin_courses = await db.courses.find({"admin_id": admin["id"]}, {"id": 1, "_id": 0}).to_list(100)
    course_ids = [c["id"] for c in admin_courses]
    
    topics_count = await db.topics.count_documents({"course_id": {"$in": course_ids}})
    notes_count = await db.pdf_notes.count_documents({"course_id": {"$in": course_ids}})
    
    # Sales stats
    purchases = await db.purchases.find({
        "course_id": {"$in": course_ids},
        "status": "completed"
    }, {"_id": 0}).to_list(1000)
    
    total_sales = sum(p.get("amount", 0) for p in purchases)
    total_students = len(set(p["user_id"] for p in purchases))
    
    return {
        "courses_count": courses_count,
        "topics_count": topics_count,
        "notes_count": notes_count,
        "total_sales": total_sales,
        "total_students": total_students,
        "total_purchases": len(purchases)
    }

# ============== ROOT ==============

@api_router.get("/")
async def root():
    return {"message": "NoteMarket API"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
