# NoteMarket - PDF Notes Marketplace

## Problem Statement
Build an app where admins upload PDF notes organized by course topics, and students can purchase and access the courses.

## Architecture
- **Frontend**: React with Tailwind CSS, shadcn/ui components
- **Backend**: FastAPI (Python) with MongoDB
- **Payments**: Stripe Checkout integration
- **Auth**: JWT-based authentication (admin/student roles)

## User Personas
1. **Admin/Educator**: Creates courses, topics, uploads PDF notes, views sales analytics
2. **Student**: Browses courses, purchases access, views/downloads PDFs

## Core Requirements
- [x] User authentication (register/login) with role selection
- [x] Admin dashboard with course/topic/note management
- [x] PDF upload and storage
- [x] Course catalog with search
- [x] Course detail page with topics and notes
- [x] Stripe payment integration
- [x] Student dashboard showing purchased courses
- [x] PDF viewer with download option

## What's Been Implemented (Feb 28, 2026)
### Backend
- User auth (register, login, JWT tokens)
- Course CRUD operations
- Topic CRUD operations
- PDF note upload and management
- Stripe checkout session creation
- Payment status polling
- Purchase tracking
- Admin statistics endpoint

### Frontend
- Landing page with hero section
- Auth pages (login/register with role selection)
- Admin dashboard (overview, courses, topics & notes)
- Student dashboard (purchased courses)
- Course catalog with search
- Course detail with topic accordion
- PDF viewer with download
- Checkout success page with polling

## Prioritized Backlog
### P0 (Critical)
- All implemented ✅

### P1 (Important)
- Email notifications for purchases
- Course preview for unpurchased users
- More course metadata (duration, difficulty)

### P2 (Nice to Have)
- Course reviews/ratings
- Progress tracking
- Search filters (price range, category)
- Admin course analytics dashboard

## Next Tasks
1. Add email notifications using SendGrid/Resend
2. Implement course categories/tags
3. Add student progress tracking
4. Enhance admin analytics
