# Coxora Estates — Testing Guide

## Backend Automated Tests
Uses Node.js built-in test runner (`node --test`), `supertest`, and an isolated `CoxoraEstates_test` database (`TEST_MONGO_URI` or `mongodb-memory-server` when `TEST_MONGO_URI` is unset). Never touches the `CoxoraEstates` production/dev database.

```bash
cd backend
npm test
```

Suites:
- `tests/unit/utils.test.js`: Slugify, NoSQL sanitizer, identifier masking, magic-byte validation.
- `tests/integration/auth.test.js`: Signup, role enforcement, RBAC, email verification, password reset token lifecycle & session invalidation, admin login.
- `tests/integration/property.test.js`: Property CRUD, image upload/deletion, draft vs published visibility, filters, category deletion protection.
- `tests/integration/booking.test.js`: Booking creation, duplicate prevention, IDOR protection, atomic reservation conflict prevention, offline payment recording, completion -> `sold`.
- `tests/integration/document.test.js`: Encrypted private upload, owner streaming, cross-customer IDOR block (403), rejection & resubmission, admin verification.
- `tests/integration/enquiry.test.js`: Public enquiry + follow-up CRM, sell request approval & draft listing conversion, dashboard stats, CSV report export.

## Frontend Automated Tests & Build
Uses Vitest + React Testing Library + jsdom.

```bash
cd frontend
npm test
npm run lint
npm run build
```
