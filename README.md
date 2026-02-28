# NoteMarket - PDF Notes Marketplace

A full-stack e-learning platform where educators upload and sell PDF study notes, and students can purchase and access them.

**Tech Stack:** React + Node.js/Express + MongoDB + Stripe

---

## 📋 Table of Contents

1. [Quick Start](#quick-start)
2. [Environment Variables](#environment-variables)
3. [Local Development](#local-development)
4. [Vercel Deployment](#vercel-deployment)
5. [Project Structure](#project-structure)
6. [API Reference](#api-reference)
7. [Database Schema](#database-schema)

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Stripe account

### 1. Clone & Install

```bash
# Backend
cd backend
npm install

# Frontend
cd frontend
yarn install
```

### 2. Configure Environment Variables

**Backend** (`/backend/.env`):
```env
MONGO_URL=mongodb://localhost:27017/notemarket_db
JWT_SECRET=your_super_secret_jwt_key_here
STRIPE_API_KEY=sk_test_your_stripe_key
PORT=8001
```

**Frontend** (`/frontend/.env`):
```env
REACT_APP_BACKEND_URL=http://localhost:8001
```

### 3. Run Locally

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
yarn start
```

- Frontend: http://localhost:3000
- Backend: http://localhost:8001

---

## 🔑 Environment Variables

### Backend Variables

| Variable | Description | How to Get |
|----------|-------------|------------|
| `MONGO_URL` | MongoDB connection string | Local: `mongodb://localhost:27017/notemarket_db` <br> Atlas: [mongodb.com/atlas](https://mongodb.com/atlas) |
| `JWT_SECRET` | Secret for JWT tokens | Generate: `openssl rand -hex 32` |
| `STRIPE_API_KEY` | Stripe Secret Key | [dashboard.stripe.com/apikeys](https://dashboard.stripe.com/apikeys) |
| `PORT` | Server port | Default: `8001` |

### Frontend Variables

| Variable | Description |
|----------|-------------|
| `REACT_APP_BACKEND_URL` | Backend API URL |

### Getting Stripe Keys

1. Go to [dashboard.stripe.com](https://dashboard.stripe.com)
2. Sign up / Login
3. Navigate to **Developers** → **API Keys**
4. Copy **Secret key** (starts with `sk_test_` or `sk_live_`)

**Test Card:** `4242 4242 4242 4242` (any future date, any CVC)

---

## 🌐 Vercel Deployment

### Option 1: Deploy via Vercel Dashboard

#### Deploy Backend

1. Go to [vercel.com](https://vercel.com) → New Project
2. Import your backend repository
3. Set **Root Directory** to `backend`
4. Add Environment Variables:
   - `MONGO_URL` → Your MongoDB Atlas URL
   - `JWT_SECRET` → Your secret key
   - `STRIPE_API_KEY` → Your Stripe key
5. Click **Deploy**
6. Copy your backend URL (e.g., `https://your-backend.vercel.app`)

#### Deploy Frontend

1. Create another New Project
2. Import your frontend repository  
3. Set **Root Directory** to `frontend`
4. Add Environment Variable:
   - `REACT_APP_BACKEND_URL` → Your backend Vercel URL
5. Click **Deploy**

### Option 2: Deploy via Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy Backend
cd backend
vercel

# When prompted:
# - Set up and deploy? Yes
# - Which scope? Select your account
# - Link to existing project? No
# - Project name? notemarket-backend
# - Directory? ./
# - Override settings? No

# Add environment variables
vercel env add MONGO_URL
vercel env add JWT_SECRET
vercel env add STRIPE_API_KEY

# Deploy to production
vercel --prod

# Deploy Frontend
cd ../frontend
vercel

# Add environment variable
vercel env add REACT_APP_BACKEND_URL

# Deploy to production
vercel --prod
```

### Vercel Configuration Files

**Backend** (`backend/vercel.json`):
```json
{
  "version": 2,
  "builds": [
    {
      "src": "server.js",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/api/(.*)",
      "dest": "server.js"
    },
    {
      "src": "/(.*)",
      "dest": "server.js"
    }
  ]
}
```

**Frontend** (`frontend/vercel.json`):
```json
{
  "version": 2,
  "builds": [
    {
      "src": "package.json",
      "use": "@vercel/static-build",
      "config": {
        "distDir": "build"
      }
    }
  ],
  "routes": [
    {
      "src": "/static/(.*)",
      "dest": "/static/$1"
    },
    {
      "src": "/(.*)",
      "dest": "/index.html"
    }
  ]
}
```

---

## 📁 Project Structure

```
/
├── backend/
│   ├── server.js              # Express app entry
│   ├── package.json           # Node dependencies
│   ├── vercel.json            # Vercel config
│   ├── .env                   # Environment variables
│   ├── models/
│   │   ├── User.js            # User model
│   │   ├── Course.js          # Course model
│   │   ├── Topic.js           # Topic model
│   │   ├── Note.js            # PDF note model
│   │   ├── Purchase.js        # Purchase model
│   │   └── Transaction.js     # Payment transaction model
│   ├── routes/
│   │   ├── auth.js            # Auth routes
│   │   ├── courses.js         # Course routes
│   │   ├── topics.js          # Topic routes
│   │   ├── notes.js           # PDF note routes
│   │   ├── purchases.js       # Purchase & Stripe routes
│   │   └── admin.js           # Admin routes
│   ├── middleware/
│   │   └── auth.js            # JWT middleware
│   └── uploads/               # PDF storage
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Landing.js
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── CourseCatalog.js
│   │   │   ├── CourseDetail.js
│   │   │   ├── AdminDashboard.js
│   │   │   ├── StudentDashboard.js
│   │   │   ├── PDFViewer.js
│   │   │   └── CheckoutSuccess.js
│   │   ├── context/
│   │   │   └── AuthContext.js
│   │   ├── components/ui/     # shadcn components
│   │   ├── App.js
│   │   └── index.css
│   ├── package.json
│   ├── vercel.json
│   └── .env
│
└── README.md
```

---

## 📡 API Reference

### Base URL
```
http://localhost:8001/api
```

### Authentication

All protected routes require:
```
Authorization: Bearer <token>
```

### Endpoints

#### Auth
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register user | No |
| POST | `/api/auth/login` | Login | No |
| GET | `/api/auth/me` | Get current user | Yes |

#### Courses
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/courses` | List all courses | No |
| GET | `/api/courses/:id` | Get single course | No |
| POST | `/api/courses` | Create course | Admin |
| PUT | `/api/courses/:id` | Update course | Admin |
| DELETE | `/api/courses/:id` | Delete course | Admin |
| GET | `/api/courses/:id/topics` | Get course topics | No |
| GET | `/api/courses/:id/notes` | Get course notes | No |

#### Topics
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/topics` | Create topic | Admin |
| GET | `/api/topics/:id/notes` | Get topic notes | No |
| DELETE | `/api/topics/:id` | Delete topic | Admin |

#### Notes
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/notes/upload` | Upload PDF | Admin |
| GET | `/api/notes/:id/view` | View PDF | Purchased |
| GET | `/api/notes/:id/download` | Download PDF | Purchased |
| DELETE | `/api/notes/:id` | Delete note | Admin |

#### Purchases
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/purchases/checkout/create` | Create checkout | Yes |
| GET | `/api/purchases/checkout/status/:sessionId` | Check payment | Yes |
| GET | `/api/purchases` | Get user purchases | Yes |
| GET | `/api/purchases/check/:courseId` | Check if purchased | Yes |

#### Admin
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/admin/courses` | Get admin's courses | Admin |
| GET | `/api/admin/stats` | Get dashboard stats | Admin |

---

## 🗄 Database Schema

### User
```javascript
{
  email: String,      // unique
  password: String,   // hashed
  name: String,
  role: "admin" | "student"
}
```

### Course
```javascript
{
  title: String,
  description: String,
  price: Number,
  thumbnailUrl: String,
  adminId: ObjectId   // ref: User
}
```

### Topic
```javascript
{
  title: String,
  description: String,
  courseId: ObjectId  // ref: Course
}
```

### Note
```javascript
{
  title: String,
  filename: String,
  fileSize: Number,
  topicId: ObjectId,  // ref: Topic
  courseId: ObjectId  // ref: Course
}
```

### Purchase
```javascript
{
  userId: ObjectId,   // ref: User
  courseId: ObjectId, // ref: Course
  amount: Number,
  sessionId: String,
  status: "pending" | "completed" | "failed"
}
```

---

## 🧪 Testing

### Test Card Numbers (Stripe)
| Card | Result |
|------|--------|
| 4242 4242 4242 4242 | Success |
| 4000 0000 0000 0002 | Decline |
| 4000 0000 0000 9995 | Insufficient funds |

Use any future expiry date and any 3-digit CVC.

---

## 📄 License

MIT License
# notes-buyer-new
