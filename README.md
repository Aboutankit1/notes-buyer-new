# NoteMarket - PDF Notes Marketplace

A complete full-stack e-learning platform where educators can upload and sell PDF study notes organized by courses and topics, while students can browse, purchase, and access the materials.

---

## 📋 Table of Contents

1. [Features](#features)
2. [Tech Stack](#tech-stack)
3. [Project Structure](#project-structure)
4. [Environment Variables](#environment-variables)
5. [Installation & Setup](#installation--setup)
6. [Database Schema](#database-schema)
7. [API Documentation](#api-documentation)
8. [Frontend Pages](#frontend-pages)
9. [Payment Flow](#payment-flow)
10. [Deployment](#deployment)
11. [Troubleshooting](#troubleshooting)

---

## ✨ Features

### For Admins/Educators
- Create and manage courses with pricing
- Organize content into topics within courses
- Upload PDF notes to specific topics
- View dashboard with sales analytics
- Track total courses, topics, notes, sales, and students

### For Students
- Browse course catalog with search functionality
- View course details with topic breakdown
- Purchase courses via secure Stripe checkout
- Access purchased PDFs (view online + download)
- Personal dashboard showing owned courses

### General
- JWT-based authentication with role selection
- Responsive design (mobile + desktop)
- Beautiful UI with custom design system
- Secure file handling for PDFs

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19, React Router v7, Tailwind CSS, shadcn/ui |
| Backend | FastAPI (Python), Pydantic, Motor (async MongoDB) |
| Database | MongoDB |
| Payments | Stripe Checkout |
| Auth | JWT (JSON Web Tokens), bcrypt |
| File Storage | Local filesystem (upgradeable to S3) |

---

## 📁 Project Structure

```
/app
├── backend/
│   ├── server.py              # Main FastAPI application (all routes)
│   ├── requirements.txt       # Python dependencies
│   ├── .env                   # Environment variables (API keys)
│   └── uploads/               # PDF files storage directory
│
├── frontend/
│   ├── public/                # Static assets
│   ├── src/
│   │   ├── components/
│   │   │   └── ui/            # shadcn/ui components
│   │   ├── context/
│   │   │   └── AuthContext.js # Authentication state management
│   │   ├── pages/
│   │   │   ├── Landing.js         # Homepage
│   │   │   ├── Login.js           # Login page
│   │   │   ├── Register.js        # Registration page
│   │   │   ├── CourseCatalog.js   # Browse all courses
│   │   │   ├── CourseDetail.js    # Single course view
│   │   │   ├── AdminDashboard.js  # Admin panel
│   │   │   ├── StudentDashboard.js# Student panel
│   │   │   ├── PDFViewer.js       # PDF viewing page
│   │   │   └── CheckoutSuccess.js # Payment success page
│   │   ├── App.js             # Main app with routing
│   │   ├── App.css            # App-specific styles
│   │   └── index.css          # Global styles + Tailwind
│   ├── package.json           # Node.js dependencies
│   ├── tailwind.config.js     # Tailwind configuration
│   └── .env                   # Frontend environment variables
│
├── memory/
│   └── PRD.md                 # Product Requirements Document
│
└── README.md                  # This file
```

---

## 🔑 Environment Variables

### Backend Configuration (`/app/backend/.env`)

```env
# MongoDB Connection
MONGO_URL="mongodb://localhost:27017"
DB_NAME="notemarket_db"

# CORS Settings
CORS_ORIGINS="*"

# Stripe Payment Gateway
STRIPE_API_KEY=sk_test_your_stripe_secret_key

# JWT Authentication
JWT_SECRET=your_super_secret_jwt_key_min_32_characters
```

#### Detailed Explanation:

| Variable | Required | Description | How to Get |
|----------|----------|-------------|------------|
| `MONGO_URL` | Yes | MongoDB connection string | Local: `mongodb://localhost:27017` <br> Atlas: Get from MongoDB Atlas dashboard |
| `DB_NAME` | Yes | Name of your database | Choose any name (e.g., `notemarket_db`) |
| `CORS_ORIGINS` | Yes | Allowed origins for CORS | Use `*` for development, specific domains for production |
| `STRIPE_API_KEY` | Yes | Stripe Secret Key | [Stripe Dashboard](https://dashboard.stripe.com/apikeys) → Secret key |
| `JWT_SECRET` | Yes | Secret key for JWT signing | Generate random string: `openssl rand -hex 32` |

### Frontend Configuration (`/app/frontend/.env`)

```env
# Backend API URL
REACT_APP_BACKEND_URL=http://localhost:8001

# WebSocket port (for development)
WDS_SOCKET_PORT=443
```

| Variable | Required | Description |
|----------|----------|-------------|
| `REACT_APP_BACKEND_URL` | Yes | Full URL to your backend API |

---

## 🚀 Installation & Setup

### Prerequisites

- **Node.js** v18 or higher
- **Python** v3.11 or higher
- **MongoDB** v6+ (local or Atlas)
- **Yarn** package manager

### Step 1: Clone/Download the Project

```bash
cd /app
```

### Step 2: Setup MongoDB

**Option A: Local MongoDB**
```bash
# Install MongoDB (Ubuntu)
sudo apt install mongodb

# Start MongoDB
sudo systemctl start mongodb
sudo systemctl enable mongodb
```

**Option B: MongoDB Atlas (Cloud)**
1. Go to [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create free cluster
3. Get connection string
4. Update `MONGO_URL` in backend `.env`

### Step 3: Setup Backend

```bash
# Navigate to backend
cd /app/backend

# Create Python virtual environment
python3 -m venv venv

# Activate virtual environment
source venv/bin/activate        # Linux/Mac
# OR
.\venv\Scripts\activate         # Windows

# Install Python dependencies
pip install -r requirements.txt

# Create uploads directory
mkdir -p uploads

# Configure environment variables
nano .env   # Edit with your values

# Start backend server
uvicorn server:app --host 0.0.0.0 --port 8001 --reload
```

Backend will be running at: `http://localhost:8001`

### Step 4: Setup Frontend

```bash
# Open new terminal
cd /app/frontend

# Install Node.js dependencies
yarn install

# Configure environment variables
nano .env   # Edit with your values

# Start frontend development server
yarn start
```

Frontend will be running at: `http://localhost:3000`

### Step 5: Verify Installation

1. Open `http://localhost:3000` in browser
2. You should see the NoteMarket landing page
3. Test API: `curl http://localhost:8001/api/`

---

## 🗄 Database Schema

### Collections

#### 1. `users`
```javascript
{
  "id": "uuid-string",
  "email": "user@example.com",
  "name": "John Doe",
  "password": "bcrypt-hashed-password",
  "role": "admin" | "student",
  "created_at": "2024-01-01T00:00:00Z"
}
```

#### 2. `courses`
```javascript
{
  "id": "uuid-string",
  "title": "Mathematics 101",
  "description": "Complete calculus course",
  "price": 29.99,
  "thumbnail_url": "https://...",
  "admin_id": "user-uuid",
  "created_at": "2024-01-01T00:00:00Z"
}
```

#### 3. `topics`
```javascript
{
  "id": "uuid-string",
  "title": "Chapter 1: Derivatives",
  "description": "Introduction to derivatives",
  "course_id": "course-uuid",
  "created_at": "2024-01-01T00:00:00Z"
}
```

#### 4. `pdf_notes`
```javascript
{
  "id": "uuid-string",
  "title": "Derivative Rules Cheatsheet",
  "filename": "uuid_original-filename.pdf",
  "topic_id": "topic-uuid",
  "course_id": "course-uuid",
  "file_size": 1024000,
  "created_at": "2024-01-01T00:00:00Z"
}
```

#### 5. `purchases`
```javascript
{
  "id": "uuid-string",
  "user_id": "user-uuid",
  "course_id": "course-uuid",
  "amount": 29.99,
  "session_id": "stripe-session-id",
  "status": "completed",
  "purchased_at": "2024-01-01T00:00:00Z"
}
```

#### 6. `payment_transactions`
```javascript
{
  "id": "uuid-string",
  "session_id": "stripe-session-id",
  "user_id": "user-uuid",
  "course_id": "course-uuid",
  "amount": 29.99,
  "currency": "usd",
  "status": "pending" | "complete" | "expired",
  "payment_status": "initiated" | "paid" | "failed",
  "created_at": "2024-01-01T00:00:00Z"
}
```

---

## 📡 API Documentation

### Base URL
```
http://localhost:8001/api
```

### Authentication

All protected routes require JWT token in header:
```
Authorization: Bearer <your-jwt-token>
```

---

### Auth Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepassword",
  "name": "John Doe",
  "role": "student"  // or "admin"
}

Response 200:
{
  "token": "jwt-token-string",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "student"
  }
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepassword"
}

Response 200:
{
  "token": "jwt-token-string",
  "user": { ... }
}
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>

Response 200:
{
  "id": "uuid",
  "email": "user@example.com",
  "name": "John Doe",
  "role": "student"
}
```

---

### Course Endpoints

#### List All Courses
```http
GET /api/courses

Response 200:
[
  {
    "id": "uuid",
    "title": "Mathematics 101",
    "description": "...",
    "price": 29.99,
    "thumbnail_url": "...",
    "created_at": "...",
    "admin_id": "...",
    "topics_count": 5,
    "notes_count": 12
  }
]
```

#### Get Single Course
```http
GET /api/courses/{course_id}

Response 200:
{
  "id": "uuid",
  "title": "Mathematics 101",
  ...
}
```

#### Create Course (Admin Only)
```http
POST /api/courses
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "title": "Mathematics 101",
  "description": "Complete calculus course",
  "price": 29.99,
  "thumbnail_url": "https://..." // optional
}

Response 200:
{ ... created course ... }
```

#### Update Course (Admin Only)
```http
PUT /api/courses/{course_id}
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "title": "Updated Title",
  "price": 39.99
}
```

#### Delete Course (Admin Only)
```http
DELETE /api/courses/{course_id}
Authorization: Bearer <admin-token>

Response 200:
{ "message": "Course deleted" }
```

#### Get Admin's Courses
```http
GET /api/admin/courses
Authorization: Bearer <admin-token>

Response 200:
[ ... admin's courses ... ]
```

---

### Topic Endpoints

#### Create Topic (Admin Only)
```http
POST /api/topics
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "title": "Chapter 1: Introduction",
  "description": "Optional description",
  "course_id": "course-uuid"
}
```

#### Get Topics for Course
```http
GET /api/courses/{course_id}/topics

Response 200:
[
  {
    "id": "uuid",
    "title": "Chapter 1",
    "description": "...",
    "course_id": "...",
    "created_at": "...",
    "notes_count": 3
  }
]
```

#### Delete Topic (Admin Only)
```http
DELETE /api/topics/{topic_id}
Authorization: Bearer <admin-token>
```

---

### PDF Notes Endpoints

#### Upload PDF (Admin Only)
```http
POST /api/notes/upload
Authorization: Bearer <admin-token>
Content-Type: multipart/form-data

file: <PDF file>
title: "Note Title"
topic_id: "topic-uuid"
course_id: "course-uuid"

Response 200:
{
  "id": "uuid",
  "title": "Note Title",
  "filename": "uuid_original.pdf",
  "file_size": 1024000,
  ...
}
```

#### Get Notes for Topic
```http
GET /api/topics/{topic_id}/notes

Response 200:
[ ... notes array ... ]
```

#### Get Notes for Course
```http
GET /api/courses/{course_id}/notes

Response 200:
[ ... all notes in course ... ]
```

#### View PDF (Requires Purchase)
```http
GET /api/notes/{note_id}/view
Authorization: Bearer <token>

Response: PDF file stream
```

#### Download PDF (Requires Purchase)
```http
GET /api/notes/{note_id}/download
Authorization: Bearer <token>

Response: PDF file download
```

#### Delete Note (Admin Only)
```http
DELETE /api/notes/{note_id}
Authorization: Bearer <admin-token>
```

---

### Payment Endpoints

#### Create Checkout Session
```http
POST /api/checkout/create
Authorization: Bearer <student-token>
Content-Type: application/json

{
  "course_id": "course-uuid",
  "origin_url": "http://localhost:3000"
}

Response 200:
{
  "url": "https://checkout.stripe.com/...",
  "session_id": "cs_test_..."
}
```

#### Check Payment Status
```http
GET /api/checkout/status/{session_id}
Authorization: Bearer <token>

Response 200:
{
  "status": "complete",
  "payment_status": "paid",
  "amount_total": 2999,
  "currency": "usd"
}
```

#### Stripe Webhook
```http
POST /api/webhook/stripe
(Called by Stripe automatically)
```

---

### Purchase Endpoints

#### Get User's Purchases
```http
GET /api/purchases
Authorization: Bearer <token>

Response 200:
[
  {
    "id": "uuid",
    "user_id": "...",
    "course_id": "...",
    "amount": 29.99,
    "status": "completed",
    "purchased_at": "..."
  }
]
```

#### Check if Course Purchased
```http
GET /api/purchases/check/{course_id}
Authorization: Bearer <token>

Response 200:
{ "purchased": true }
```

---

### Admin Stats Endpoint

```http
GET /api/admin/stats
Authorization: Bearer <admin-token>

Response 200:
{
  "courses_count": 5,
  "topics_count": 20,
  "notes_count": 45,
  "total_sales": 1500.00,
  "total_students": 50,
  "total_purchases": 75
}
```

---

## 🖥 Frontend Pages

| Route | Component | Description | Access |
|-------|-----------|-------------|--------|
| `/` | Landing | Homepage with hero, features | Public |
| `/login` | Login | User login form | Public |
| `/register` | Register | User registration with role | Public |
| `/courses` | CourseCatalog | Browse all courses | Public |
| `/courses/:id` | CourseDetail | Single course with topics | Public |
| `/admin` | AdminDashboard | Admin overview stats | Admin only |
| `/admin/courses` | AdminDashboard | Manage courses | Admin only |
| `/admin/content` | AdminDashboard | Manage topics & notes | Admin only |
| `/dashboard` | StudentDashboard | Student's purchased courses | Student only |
| `/view/:noteId` | PDFViewer | View purchased PDF | Authenticated |
| `/checkout/success` | CheckoutSuccess | Payment confirmation | Authenticated |

---

## 💳 Payment Flow

### How Stripe Integration Works

1. **Student clicks "Purchase Course"**
   - Frontend sends `POST /api/checkout/create` with course_id

2. **Backend creates Stripe Checkout Session**
   - Creates payment_transaction record (status: pending)
   - Returns Stripe checkout URL

3. **Student redirected to Stripe**
   - Completes payment on Stripe's hosted page
   - Uses test card: `4242 4242 4242 4242`

4. **Stripe redirects to success page**
   - URL includes `session_id` parameter

5. **Frontend polls payment status**
   - Calls `GET /api/checkout/status/{session_id}`
   - Backend checks with Stripe API

6. **On successful payment**
   - Backend creates purchase record
   - Student gains access to course PDFs

### Test Cards (Stripe Test Mode)

| Card Number | Result |
|-------------|--------|
| 4242 4242 4242 4242 | Success |
| 4000 0000 0000 0002 | Decline |
| 4000 0000 0000 9995 | Insufficient funds |

Use any future expiry date and any 3-digit CVC.

---

## 🌐 Deployment

### Production Checklist

1. **Environment Variables**
   - Use production Stripe keys (`sk_live_...`)
   - Set strong JWT_SECRET
   - Configure proper CORS_ORIGINS

2. **MongoDB**
   - Use MongoDB Atlas or dedicated server
   - Enable authentication
   - Set up backups

3. **File Storage**
   - Consider AWS S3 for PDFs
   - Set up CDN for thumbnails

4. **Security**
   - Enable HTTPS
   - Set secure cookie flags
   - Rate limiting

### Docker Deployment

```dockerfile
# Backend Dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["uvicorn", "server:app", "--host", "0.0.0.0", "--port", "8001"]
```

```dockerfile
# Frontend Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package.json yarn.lock ./
RUN yarn install
COPY . .
RUN yarn build
CMD ["npx", "serve", "-s", "build", "-l", "3000"]
```

---

## 🔧 Troubleshooting

### Common Issues

#### Backend won't start
```bash
# Check logs
tail -f /var/log/supervisor/backend.err.log

# Common fixes:
pip install -r requirements.txt  # Missing dependencies
mkdir -p uploads                  # Missing uploads folder
```

#### MongoDB connection failed
```bash
# Check if MongoDB is running
sudo systemctl status mongodb

# Test connection
mongosh "mongodb://localhost:27017"
```

#### Stripe checkout fails
```bash
# Verify API key is set
grep STRIPE_API_KEY /app/backend/.env

# Key should start with sk_test_ or sk_live_
```

#### CORS errors
```bash
# Update backend .env
CORS_ORIGINS="http://localhost:3000,https://yourdomain.com"

# Restart backend
sudo supervisorctl restart backend
```

#### PDF upload fails
```bash
# Check uploads directory permissions
chmod 755 /app/backend/uploads

# Check file size (default limit ~100MB)
```

---

## 📞 Support

For issues or questions:
1. Check troubleshooting section above
2. Review backend logs: `/var/log/supervisor/backend.err.log`
3. Check browser console for frontend errors

---

## 📄 License

MIT License - feel free to use for personal or commercial projects.
