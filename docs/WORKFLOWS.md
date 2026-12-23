# Coxora Estates — Business Workflows

1. **Property Publication Lifecycle**:
   - Admin creates property (`publicationStatus: "draft"`, `availabilityStatus: "available"`), uploads images (compressed to WebP), sets cover image, and publishes (`publicationStatus: "published"`).
   - Only `published` and non-deleted properties appear on the public website.
2. **Customer Property Booking Workflow**:
   - Customer browses public property details and clicks **Book Property**.
   - Unauthenticated users are redirected to `/login` or `/signup` and returned to `/account/book-property/:propertyId`.
   - Duplicate active bookings by the same customer for the same property are blocked (`409`).
   - Admin transitions status (`submitted` -> `under_review` -> `documents_verified` -> `confirmed` -> `completed`).
   - Confirming atomically reserves the property (`availabilityStatus: "reserved"`), blocking concurrent confirmation of any competing booking.
   - Completing a sale updates availability to `sold`; completing a rental updates availability to `rented` and creates a `Rental` lease record.
3. **Encrypted Document Verification**:
   - Customers upload PDF/JPG/PNG documents; files undergo magic-byte validation, AES-256-GCM encryption, and private storage.
   - Admins review documents via authenticated streaming (`GET /api/documents/:id/access`), approve, reject, or request resubmission.
4. **Sell Request Workflow**:
   - Authenticated owners submit property details, photos, and ownership documents (`CX-SR-000001`).
   - Admin inspects, verifies ownership, approves, and converts the request into a **draft** property listing (`POST /api/admin/sell-requests/:id/convert`) for final review before publishing.
5. **Rental Lifecycle**:
   - When a lease ends, Admin releases the rental (`PATCH /api/admin/rentals/:id/release`), marking the rental `completed` (preserving history) and setting the property back to `available`.
6. **Enquiries & Site Visits**:
   - Guests or customers submit enquiries (`CX-ENQ-000001`) and site visit requests (`CX-SV-000001`). Site visits prevent overlapping confirmed time slots on the same property and date.
