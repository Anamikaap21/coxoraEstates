# Coxora Estates — REST API Documentation

Base URL: `http://localhost:5000/api`

## Standard Response Envelope
Success:
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {}
}
```
Error:
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [{ "field": "email", "message": "Valid email is required" }]
}
```

## Authentication (`/api/auth`)
- `POST /api/auth/register` — Public customer signup (`fullName`, `email`, `mobile`, `password`, `confirmPassword`, `consentAccepted: true`). Always assigns `role: "customer"`.
- `POST /api/auth/login` — Customer/user login. Sets HttpOnly `cx_access_token` & `cx_refresh_token` cookies and returns `accessToken`.
- `POST /api/auth/admin/login` — Admin portal login (rejects `customer` accounts with `403`).
- `POST /api/auth/logout` — Revokes refresh session and clears cookies.
- `POST /api/auth/refresh` — Rotates refresh token and issues fresh access token.
- `POST /api/auth/forgot-password` — Rate-limited; sends 30-min single-use reset link via SMTP; always returns generic `200` message.
- `POST /api/auth/reset-password` — Validates hashed token, updates password, increments `tokenVersion`, revokes all sessions.
- `POST /api/auth/verify-email` — Verifies 24-hour email token.
- `POST /api/auth/resend-verification` — Re-sends email verification link.
- `GET /api/auth/me` — Authenticated user profile.
- `PATCH /api/auth/change-password` — Authenticated password update.

## Public Property & Content Endpoints
- `GET /api/health` — Database & integration configuration health status.
- `GET /api/properties` — Paginated published listings (`search`, `location`, `purpose`, `category`, `minBudget`, `maxBudget`, `bedrooms`, `minArea`, `furnishingStatus`, `availabilityStatus`, `amenities`, `sort`, `page`, `limit`).
- `GET /api/properties/featured` — Featured published properties.
- `GET /api/properties/latest` — Latest published properties.
- `GET /api/properties/:slug` — Property details + related published properties.
- `GET /api/categories` — Active categories ordered by `displayOrder`.
- `GET /api/content/banners` & `GET /api/content/testimonials`
- `GET /api/settings/public` — Public contact, WhatsApp, map, and editorial content.
- `GET /api/dashboard/public-stats` — Real published listing & completed transaction counts.
- `POST /api/enquiries` — Public/guest enquiry submission (rate-limited).
- `POST /api/site-visits` — Public or authenticated site visit request (with slot conflict check).
- `GET /api/sitemap.xml` — Dynamic XML sitemap of published properties.

## Customer Endpoints (Authenticated)
- `GET /api/customer/dashboard`
- `PATCH /api/users/profile`
- `POST /api/bookings`, `GET /api/bookings/my`, `GET /api/bookings/my/:id`, `PATCH /api/bookings/:id/cancel`
- `GET /api/documents/requirements`, `POST /api/documents/upload`, `GET /api/documents/my`, `GET /api/documents/:id/access`, `PATCH /api/documents/:id/resubmit`
- `POST /api/sell-requests`, `GET /api/sell-requests/my`
- `GET /api/site-visits/my`
- `GET /api/wishlist`, `POST /api/wishlist/:propertyId`, `DELETE /api/wishlist/:propertyId`
- `GET /api/notifications`, `PATCH /api/notifications/:id/read`, `PATCH /api/notifications/read-all`

## Admin Endpoints (Authenticated + `admin` / `super_admin`)
- `GET /api/admin/dashboard`
- `GET/POST /api/admin/properties`, `GET/PATCH/DELETE /api/admin/properties/:id`, `PATCH /api/admin/properties/:id/status`, `PATCH /api/admin/properties/:id/publish`, `POST /api/admin/properties/:id/images`, `PATCH /api/admin/properties/:id/images/order`, `DELETE /api/admin/properties/:id/images/:imageId`
- `GET/POST /api/admin/categories`, `PATCH/DELETE /api/admin/categories/:id`
- `GET /api/admin/bookings`, `GET /api/admin/bookings/:id`, `PATCH /api/admin/bookings/:id/status`, `POST /api/admin/bookings/:id/payments`
- `GET /api/admin/documents`, `PATCH /api/admin/documents/:id/verify`, `POST/PATCH/DELETE /api/admin/documents/requirements`
- `GET /api/admin/sell-requests`, `GET /api/admin/sell-requests/:id`, `PATCH /api/admin/sell-requests/:id/status`, `POST /api/admin/sell-requests/:id/convert`
- `GET /api/admin/rentals`, `PATCH /api/admin/rentals/:id/release`
- `GET /api/admin/customers`, `GET /api/admin/customers/:id`, `PATCH /api/admin/customers/:id/status`
- `GET /api/admin/enquiries`, `GET /api/admin/enquiries/:id`, `PATCH /api/admin/enquiries/:id/status`, `POST /api/admin/enquiries/:id/follow-ups`
- `GET /api/admin/site-visits`, `PATCH /api/admin/site-visits/:id/status`
- `GET/POST/PATCH/DELETE /api/admin/content/banners` & `/testimonials`
- `GET/PATCH /api/admin/settings`, `POST /api/admin/settings/logo`
- `GET /api/admin/reports` (`type`, `startDate`, `endDate`, `status`, `format=csv`)
- `GET/POST /api/admin/admins`, `PATCH /api/admin/admins/:id/status`, `GET /api/admin/audit-logs`
