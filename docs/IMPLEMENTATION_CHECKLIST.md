# Coxora Estates — Implementation Checklist

## Phase 1 — Workspace and Project Setup
- [x] Inspect workspace and toolchain
- [x] Create root `.gitignore` and separate `frontend/`, `backend/`, `docs/` structure
- [x] Configure `backend/package.json` and `frontend/package.json`
- [x] Create `.env.example` files for frontend and backend
- [x] Install frontend and backend dependencies
- [x] Configure MongoDB connection (`dbName: "CoxoraEstates"`) and environment validation
- [x] Implement `/api/health` endpoint

## Phase 2 — Authentication & Core Models
- [x] Implement 23 Mongoose models (`User`, `Session`, `EmailVerificationToken`, `PasswordResetToken`, `AuditLog`, `Counter`, `EmailJob`, etc.)
- [x] Implement customer signup, email verification, login, refresh token rotation, logout
- [x] Implement admin login and RBAC (`customer`, `admin`, `super_admin`)
- [x] Implement secure forgot/reset password flow via Nodemailer SMTP
- [x] Create `seedAdmin.js`, `seedCategories.js`, `seedSettings.js`

## Phase 3 — UI Foundation & Branding
- [x] Integrate attached Coxora Estates logo (`frontend/src/assets/images/logo.jpg` & `frontend/public/logo.jpg`)
- [x] Configure Tailwind CSS brand palette (`#C6A15B`, `#795020`, `#FAF7F2`, `#171717`, `#EDE5D8`, `#D5B374`), Playfair Display + Inter typography, animations & reduced-motion support
- [x] Build reusable common components (`Button`, `Input`, `Modal`, `Loader`, `Skeleton`, `Pagination`, `ConfirmDialog`, `EmptyState`, `ErrorBoundary`)
- [x] Build `PublicLayout`, `AuthLayout`, `CustomerLayout`, `AdminLayout`

## Phase 4 — Admin Property & Category Management
- [x] Category CRUD + ordering + protection against deleting categories in use
- [x] Property CRUD + publication/availability separation + soft deletion
- [x] Property image upload (desktop, drag-and-drop, mobile gallery/camera) with Sharp compression & Cloudinary/local adapter
- [x] Admin Dashboard with live MongoDB stats & Recharts visualizations

## Phase 5 — Public Website Module
- [x] Home, Buy, Rent, Properties, Property Details, About Us, Contact Us, Privacy Policy, Terms & Conditions, 404
- [x] Search, filters, sorting, pagination, SEO metadata & sitemap/robots

## Phase 6 — Customer Dashboard & Booking Workflow
- [x] Customer dashboard, profile, change password
- [x] Multi-step property booking workflow with duplicate & atomic concurrency protection
- [x] Booking status history, admin booking review, offline payment records

## Phase 7 — Secure Document Upload & Verification
- [x] AES-256-GCM encrypted private storage adapter + authenticated streaming access (never static-exposed)
- [x] Customer document upload, preview, resubmit
- [x] Admin verification queue, approve/reject/resubmit with audit logging

## Phase 8 — Sell Requests & Rental Management
- [x] Authenticated Sell Property request submission + ownership doc upload
- [x] Admin review & one-click conversion to draft property listing
- [x] Rental lifecycle management & release back to Available

## Phase 9 — Communication (Enquiries, Site Visits, WhatsApp, Emails)
- [x] Contact Us & public Enquiry submission + Admin CRM follow-ups
- [x] Site Visit scheduling, conflict checks, status updates
- [x] Dynamic WhatsApp click-to-chat button & branded Nodemailer HTML templates

## Phase 10 — Wishlist, Notifications, Content, Settings & Reports
- [x] Customer Wishlist & Notifications
- [x] Admin Website Content, Banners, Testimonials & Settings management
- [x] Reports module with date/status/category filters and CSV export

## Phase 11 — Security, Accessibility & Performance Review
- [x] Verify Helmet, CORS, CSRF/cookie protections, rate limiting, NoSQL/XSS sanitization
- [x] Verify responsive layouts, reduced-motion, and route-based lazy loading

## Phase 12 — Automated Testing & Final Documentation
- [x] Backend unit & integration tests (isolated `CoxoraEstates_test` DB) — 12/12 passing
- [x] Frontend component tests (Vitest + RTL) — 5/5 passing
- [x] Complete `docs/` suite and root `README.md`
- [x] Frontend production build & ESLint verification

## Pending External Configurations (Require Live Credentials)
- `MONGO_URI` (MongoDB Atlas connection string for `CoxoraEstates`)
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM_EMAIL` (for live email delivery)
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` (`PROPERTY_STORAGE_PROVIDER=cloudinary` for production)
- Production private encrypted object storage credentials (`PRIVATE_STORAGE_PROVIDER=private_object` & `PRIVATE_STORAGE_ENCRYPTION_KEY`)
- `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` in `backend/.env` for initial `npm run seed:admin`
