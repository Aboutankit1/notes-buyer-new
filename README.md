# NoteMarket - PDF Notes Marketplace

A full-stack platform where educators upload PDF notes organized by course topics, and students can purchase and access the courses.

## Features

- **Admin/Educator Dashboard**: Create courses, organize topics, upload PDF notes, view sales analytics
- **Student Dashboard**: Browse courses, purchase access, view/download PDFs
- **Stripe Payments**: Secure checkout for course purchases
- **JWT Authentication**: Role-based access (admin/student)

## Tech Stack

- **Frontend**: React, Tailwind CSS, shadcn/ui
- **Backend**: FastAPI (Python), MongoDB
- **Payments**: Stripe

---

## 🔑 Where to Add Your Keys

### Backend Environment Variables

Edit the file: `/app/backend/.env`

```env
MONGO_URL="mongodb://localhost:27017"
DB_NAME="test_database"
CORS_ORIGINS="*"
STRIPE_API_KEY=your_stripe_secret_key_here
JWT_SECRET=your_jwt_secret_here
```

| Variable | Description | Where to Get |
|----------|-------------|--------------|
| `MONGO_URL` | MongoDB connection string | Your MongoDB instance or MongoDB Atlas |
| `DB_NAME` | Database name | Choose any name |
| `STRIPE_API_KEY` | Stripe Secret Key | [Stripe Dashboard](https://dashboard.stripe.com/apikeys) → Secret key (starts with `sk_`) |
| `JWT_SECRET` | Secret for JWT tokens | Generate a random secure string |

### Frontend Environment Variables

Edit the file: `/app/frontend/.env`

```env
REACT_APP_BACKEND_URL=http://localhost:8001
```

| Variable | Description |
|----------|-------------|
| `REACT_APP_BACKEND_URL` | URL where your backend API is running |

---

## 🚀 How to Run

### Prerequisites

- Node.js (v18+)
- Python (v3.11+)
- MongoDB (running locally or MongoDB Atlas)

### 1. Backend Setup

```bash
# Navigate to backend directory
cd /app/backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the backend server
uvicorn server:app --host 0.0.0.0 --port 8001 --reload
```

### 2. Frontend Setup

```bash
# Navigate to frontend directory
cd /app/frontend

# Install dependencies
yarn install

# Start the frontend server
yarn start
```

### 3. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8001/api

---

## 📁 Project Structure

```
/app
├── backend/
│   ├── server.py          # FastAPI application
│   ├── requirements.txt   # Python dependencies
│   ├── .env               # Backend environment variables
│   └── uploads/           # PDF storage directory
│
├── frontend/
│   ├── src/
│   │   ├── pages/         # React pages
│   │   ├── components/    # UI components
│   │   └── context/       # Auth context
│   ├── package.json       # Node dependencies
│   └── .env               # Frontend environment variables
│
└── README.md
```

---

## 🔐 Getting Stripe Keys

1. Go to [Stripe Dashboard](https://dashboard.stripe.com/)
2. Sign up or log in
3. Navigate to **Developers** → **API Keys**
4. Copy the **Secret key** (starts with `sk_test_` for test mode)
5. Paste it in `/app/backend/.env` as `STRIPE_API_KEY`

**For Testing**: Use Stripe's test mode keys. Test card: `4242 4242 4242 4242`

---

## 👤 User Roles

### Admin/Educator
- Register with "Educator" role
- Create and manage courses
- Add topics and upload PDF notes
- View sales statistics

### Student
- Register with "Student" role
- Browse course catalog
- Purchase courses via Stripe
- View and download purchased PDFs

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/courses` | Get all courses |
| POST | `/api/courses` | Create course (admin) |
| POST | `/api/topics` | Create topic (admin) |
| POST | `/api/notes/upload` | Upload PDF (admin) |
| POST | `/api/checkout/create` | Create Stripe checkout |
| GET | `/api/purchases` | Get user purchases |

---

## License

MIT
