# NoteMarket - PDF Notes Marketplace PRD

## Problem Statement
Build an app where admins upload PDF notes organized by course topics, and students can purchase and access the courses using React and Node.js.

## Architecture
- **Frontend**: React + Tailwind CSS + shadcn/ui
- **Backend**: Node.js + Express.js + MongoDB (Mongoose)
- **Payments**: Stripe Checkout
- **Auth**: JWT-based authentication
- **Deployment**: Vercel-ready configuration

## User Personas
1. **Admin/Educator**: Creates courses, topics, uploads PDFs, views analytics
2. **Student**: Browses courses, purchases access, views/downloads PDFs

## Core Requirements (Implemented)
- [x] User authentication with role selection (admin/student)
- [x] Admin dashboard with course/topic/note management
- [x] PDF upload and secure storage
- [x] Course catalog with search
- [x] Course detail page with topic accordion
- [x] Stripe payment integration
- [x] Student dashboard showing purchased courses
- [x] PDF viewer with download option
- [x] Vercel deployment configuration

## What's Been Implemented (Feb 28, 2026)

### Backend (Node.js/Express)
- User auth: register, login, JWT tokens
- Course CRUD operations
- Topic CRUD operations
- PDF note upload (Multer)
- Stripe checkout session creation
- Payment status polling
- Purchase tracking
- Admin statistics endpoint

### Frontend (React)
- Landing page with hero section
- Auth pages (login/register with role selection)
- Admin dashboard (overview, courses, topics & notes)
- Student dashboard (purchased courses)
- Course catalog with search
- Course detail with topic accordion
- PDF viewer with download
- Checkout success page with polling

### Deployment
- Vercel configuration for backend (vercel.json)
- Vercel configuration for frontend (vercel.json)

## Key Files
- `/backend/server.js` - Express app entry
- `/backend/routes/` - API route handlers
- `/backend/models/` - Mongoose models
- `/frontend/src/pages/` - React pages
- `/README.md` - Complete documentation

## Next Tasks
1. Add email notifications for purchases
2. Implement course categories/tags
3. Add student progress tracking
4. Enhance admin analytics dashboard
