# Coxora Estates — Database Schema (`CoxoraEstates`)

Database Connection: `mongoose.connect(MONGO_URI, { dbName: "CoxoraEstates" })`
Test Database: Explicitly isolated via `TEST_MONGO_URI` / `CoxoraEstates_test`.

## Collections (23)
1. `users`: Customer (`customer`) and Administrator (`admin`, `super_admin`) accounts. Stores `passwordHash` (`select: false`), `tokenVersion`, `isActive`, `isEmailVerified`, contact & address fields.
2. `sessions`: Refresh token hashes (`refreshTokenHash`), user reference, `isRevoked`, and TTL index on `expiresAt`.
3. `emailverificationtokens`: Single-use SHA-256 hashed verification tokens with TTL index.
4. `passwordresettokens`: Single-use SHA-256 hashed reset tokens with 30-minute TTL index.
5. `categories`: Dynamic property categories (`Apartments`, `Flats`, `Builder Floors`, `Villas`, `Independent Houses`, `Plots and Land`, `Commercial Properties`) with `propertyTypeGroup` (`residential`, `plot`, `commercial`) and `displayOrder`.
6. `properties`: Full property inventory with `propertyCode` (`CX-PROP-000001`), unique `slug`, separate `publicationStatus` (`draft`, `published`, `unpublished`, `archived`) and `availabilityStatus` (`available`, `reserved`, `under_process`, `sold`, `rented`, `unavailable`), `images[]`, `isDeleted` soft-deletion flag, and text/compound search indexes.
7. `bookings`: Booking requests (`CX-BK-000001`) with `isActiveRequest` partial unique index `{ property: 1, customer: 1 }` and `isConfirmedReservation` partial unique index `{ property: 1 }` to prevent duplicate requests and double reservations.
8. `bookingstatushistories`: Immutable status transition audit trail (`fromStatus`, `toStatus`, `remarks`, `changedBy`).
9. `documents`: Encrypted private document metadata (`storageKey`, `encryptionIv`, `encryptionAuthTag`, `fileHash`, `maskedIdentifier`, `status`, `verificationMethod: "manual_admin_review"`, `history[]`).
10. `documentrequirements`: Configurable checklist items per `transactionType` (`buy`, `rent`, `sell`) and optional `category`.
11. `sellrequests`: Owner selling requests (`CX-SR-000001`) with status workflow and `convertedProperty` reference preventing duplicate listing creation.
12. `rentals`: Active and historical lease records linking `property`, `booking`, and `tenant`, preserving lease history even after property re-release.
13. `enquiries`: Public/customer enquiries (`CX-ENQ-000001`) with `followUps[]` CRM log.
14. `sitevisits`: Scheduled walkthroughs (`CX-SV-000001`) with date/time slot conflict checks.
15. `wishlists`: Unique `{ customer, property }` saved property pairs.
16. `notifications`: In-app alerts for customers and admins.
17. `settings`: Singleton (`key: "global"`) storing public contact info, WhatsApp number, map location, booking instructions, and website content.
18. `banners`: Admin-managed homepage hero banners.
19. `testimonials`: Admin-managed publishable client testimonials.
20. `paymentrecords`: Admin-recorded offline payments (`bank_transfer`, `neft_rtgs`, `cheque`, `demand_draft`, `upi`, `cash`) linked to bookings.
21. `auditlogs`: Security & administrative audit trail across auth, documents, bookings, properties, and settings.
22. `emailjobs`: Idempotent email queue & delivery status log (`pending`, `sent`, `failed`, `pending_config`).
23. `counters`: Atomic sequence counters for generating `CX-PROP-*`, `CX-BK-*`, `CX-ENQ-*`, `CX-SR-*`, `CX-SV-*`.
