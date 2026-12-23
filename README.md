# Coxora Estates — Full-Stack Real Estate Platform & Admin System

A complete, production-oriented real estate web platform and admin CRM built for **Coxora Estates**. Coxora Estates directly curates, verifies, and manages residential and commercial properties (Buy, Sell, and Rent) with **zero third-party brokers or dealers**.

## Technology Stack
- **Frontend**: React 18, Vite, Tailwind CSS, React Router DOM, Axios, Framer Motion, Lucide React, React Hook Form, Zod, Recharts, React Hot Toast.
- **Backend**: Node.js (ES Modules), Express.js, Mongoose, JWT, Bcrypt, Multer, Sharp, Nodemailer, Helmet, Express Rate Limit, Zod.
- **Database**: MongoDB Atlas (Database name explicitly configured as `CoxoraEstates`).
- **Storage**: Cloudinary / local dev adapter for public property photos; AES-256-GCM encrypted private storage for sensitive documents.

## Root Project Structure
```text
coxoraEstates/
├── frontend/          # React + Vite application (port 5173)
├── backend/           # Node.js + Express REST API (port 5000)
├── docs/              # Architecture, Schema, API, Security, Testing docs
├── .gitignore
└── README.md
```

## Prerequisites
- Node.js >= 20
- npm >= 10
- MongoDB Atlas connection string (`MONGO_URI`)
- SMTP credentials (optional for local startup; required for live email delivery)
- Cloudinary credentials (required in production; local adapter supported in development)

## Installation & Setup

### 1. Backend Setup
```bash
cd backend
cp .env.example .env
# Edit backend/.env with MONGO_URI, JWT_SECRET, JWT_REFRESH_SECRET, ADMIN_* and SMTP_* values
npm install
npm run seed:admin
npm run seed:categories
npm run seed:settings
# Optional (Development / Authorized Presentation Only):
npm run seed:demo
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
cp .env.example .env
# Ensure VITE_API_URL=http://localhost:5000/api
npm install
npm run dev
```

## Local URLs
- Public Website: `http://localhost:5173`
- Customer Login: `http://localhost:5173/login`
- Customer Signup: `http://localhost:5173/signup`
- Customer Dashboard: `http://localhost:5173/account`
- Admin Login: `http://localhost:5173/admin/login`
- Admin Dashboard: `http://localhost:5173/admin/dashboard`
- Backend API: `http://localhost:5000`
- API Health Check: `http://localhost:5000/api/health`

## Testing & Production Build Commands
- Backend tests: `cd backend && npm test`
- Seed presentation demo data: `cd backend && npm run seed:demo`
- Safely remove ONLY demo records (`isDemo: true`): `cd backend && npm run clear:demo -- --confirm`
- Frontend tests: `cd frontend && npm test`
- Frontend lint: `cd frontend && npm run lint`
- Frontend production build: `cd frontend && npm run build`

## Documentation
- [Architecture](docs/ARCHITECTURE.md)
- [Database Schema](docs/DATABASE_SCHEMA.md)
- [API Documentation](docs/API_DOCUMENTATION.md)
- [Business Workflows](docs/WORKFLOWS.md)
- [Environment Setup](docs/ENVIRONMENT_SETUP.md)
- [Security Controls](docs/SECURITY.md)
- [Testing Guide](docs/TESTING.md)
- [Implementation Checklist](docs/IMPLEMENTATION_CHECKLIST.md)

## Pending External Configurations
Live external integrations (MongoDB Atlas URI, SMTP email delivery, Cloudinary uploads, and production encrypted object storage) require real credentials in `backend/.env` before live production deployment.
