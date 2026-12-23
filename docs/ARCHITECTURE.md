# Coxora Estates — System Architecture

## Overview
Coxora Estates is a direct-to-consumer luxury real estate platform built with a strict separation between the React + Vite frontend (`frontend/`) and the Node.js + Express REST API backend (`backend/`), backed by MongoDB Atlas (`CoxoraEstates`).

There is **no** broker, agent, or third-party dealer marketplace module. All listings, verification, bookings, selling requests, rentals, and communications are managed directly by Coxora Estates.

## Directory Separation
- `frontend/`: Standalone Vite + React 18 SPA with Tailwind CSS, React Router, React Hook Form + Zod, Recharts, Framer Motion, and centralized Axios service layer (`src/services/api.js`).
- `backend/`: Standalone Node.js ES Modules Express API structured in MVC + Service Layer (`config/`, `models/`, `controllers/`, `services/`, `routes/`, `middleware/`, `validators/`, `templates/`, `scripts/`, `jobs/`).
- `docs/`: Architecture, database schema, API reference, workflows, environment setup, security, testing, and checklist documentation.

## Three Frontend Experiences
1. **Public Real Estate Website** (`/`, `/buy`, `/rent`, `/sell`, `/properties`, `/properties/:slug`, `/about`, `/contact`, `/privacy-policy`, `/terms`)
2. **Authenticated Customer Portal** (`/account/*`) — Protected by `ProtectedRoute` + `RoleRoute(["customer"])`
3. **Protected Admin Management Suite** (`/admin/*`) — Dedicated `/admin/login`, protected by `ProtectedRoute` + `RoleRoute(["admin", "super_admin"])`. Admin navigation is hidden from the public website.

## Backend Layer Responsibilities
- **Routes (`src/routes/`)**: Maps URL endpoints, attaches rate limiters, auth/role middleware, Multer file uploaders, and Zod validators.
- **Controllers (`src/controllers/`)**: Parses HTTP inputs, delegates to services, and returns standardized `ApiResponse` JSON payloads.
- **Services (`src/services/`)**: Implements business logic, concurrency-safe ID generation (`CX-PROP-000001`, `CX-BK-000001`, `CX-ENQ-000001`, `CX-SR-000001`, `CX-SV-000001`), atomic reservation locks, encrypted document handling, and email queueing.
- **Models (`src/models/`)**: Mongoose schemas with validation, indexes, TTL expiry, and relational references.
- **Storage Adapters (`src/services/storage/`)**:
  - Public property imagery: Sharp WebP optimization -> Cloudinary (production) or `uploads/properties` (explicit dev mode).
  - Private customer documents: AES-256-GCM encrypted files saved in `uploads/private` (dev) or configured private encrypted object storage — never served statically.
