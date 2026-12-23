# Coxora Estates — Security Controls

- **Authentication & Sessions**: Passwords hashed with bcrypt (12 salt rounds, min length 12 + complexity). Short-lived JWT access tokens + rotating SHA-256 hashed refresh tokens stored in MongoDB `sessions` with TTL expiry and HttpOnly/SameSite cookies.
- **Session Invalidation**: Password resets, password changes, and account deactivations increment `User.tokenVersion` and revoke all active `Session` documents.
- **RBAC & Anti-Privilege Escalation**: Public `/api/auth/register` hardcodes `role: "customer"`. Admin routes require `requireAdmin` (`admin` or `super_admin`). Initial admin is created solely via `seedAdmin.js`.
- **Ownership / IDOR Protection**: Customer endpoints enforce `customer: req.user._id` or `owner: req.user._id`. Document streaming verifies owner or admin before decrypting.
- **Private Document Encryption**: Documents are validated via magic bytes (`%PDF-`, PNG, JPEG), AES-256-GCM encrypted, stored outside static public paths (`uploads/private`), streamed with `Cache-Control: no-store` and `X-Content-Type-Options: nosniff`, and logged in `auditlogs`. Raw ID numbers are masked (`******1234`) and omitted from reports and emails.
- **Injection & Abuse Mitigations**: Helmet headers, strict CORS allowlist, CSRF origin/`X-Requested-With` verification, recursive NoSQL `$`/`.` key stripping, Zod schema validation, express-rate-limit on auth/password-reset/enquiry routes, and CSV formula-injection escaping.
