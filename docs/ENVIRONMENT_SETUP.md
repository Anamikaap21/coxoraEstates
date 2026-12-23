# Coxora Estates — Environment Setup

## 1. Prerequisites
- Node.js v20+ (verified on v22.14.0)
- npm v10+
- MongoDB Atlas cluster (database name: `CoxoraEstates`)
- SMTP provider credentials (for email verification, password reset, and alerts)
- Cloudinary credentials (for production public property imagery)
- Private encrypted object storage credentials (for production sensitive documents)

## 2. Backend Configuration (`backend/.env`)
Copy `backend/.env.example` to `backend/.env` and configure:
- `MONGO_URI`: MongoDB Atlas connection string. Mongoose enforces `dbName: "CoxoraEstates"`.
- `JWT_SECRET` and `JWT_REFRESH_SECRET`: Minimum 32-character random secrets.
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM_EMAIL`: Live SMTP credentials.
- `PROPERTY_STORAGE_PROVIDER`: `local` for local dev, `cloudinary` for production.
- `PRIVATE_STORAGE_PROVIDER`: `local` for local dev, `private_object` for production + `PRIVATE_STORAGE_ENCRYPTION_KEY` (64-char hex).
- `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`: Used once by `npm run seed:admin`.

## 3. Initial Database Seeding (in `backend/`)
```bash
npm run seed:admin
npm run seed:categories
npm run seed:settings
```

## 4. Frontend Configuration (`frontend/.env`)
Copy `frontend/.env.example` to `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```
