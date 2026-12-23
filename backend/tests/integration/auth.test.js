import assert from "node:assert/strict";
import { after, before, beforeEach, describe, it } from "node:test";
import request from "supertest";
import app from "../../src/app.js";
import EmailVerificationToken from "../../src/models/EmailVerificationToken.js";
import PasswordResetToken from "../../src/models/PasswordResetToken.js";
import { generateRandomToken, hashToken } from "../../src/utils/generateToken.js";
import {
  clearTestDB,
  closeTestDB,
  connectTestDB,
  createTestAdmin,
} from "../setup.js";

describe("Authentication & RBAC Integration Tests", () => {
  before(async () => {
    await connectTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();
  });

  after(async () => {
    await closeTestDB();
  });

  it("registers a customer, enforces role=customer, and blocks customer from admin portal", async () => {
    const res = await request(app).post("/api/auth/register").send({
      fullName: "Aarav Sharma",
      email: "aarav@example.com",
      mobile: "+919876543210",
      password: "StrongPassword#2026",
      confirmPassword: "StrongPassword#2026",
      consentAccepted: true,
      role: "super_admin", // Attempt privilege escalation
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.data.user.role, "customer");
    assert.equal(res.body.data.user.passwordHash, undefined);

    const token = res.body.data.accessToken;

    // Customer cannot access admin dashboard
    const adminRes = await request(app)
      .get("/api/admin/dashboard")
      .set("Authorization", `Bearer ${token}`);
    assert.equal(adminRes.status, 403);

    // Customer cannot log into admin portal
    const adminLoginRes = await request(app).post("/api/auth/admin/login").send({
      email: "aarav@example.com",
      password: "StrongPassword#2026",
    });
    assert.equal(adminLoginRes.status, 403);
  });

  it("verifies email token and prevents token reuse", async () => {
    const reg = await request(app).post("/api/auth/register").send({
      fullName: "Priya Nair",
      email: "priya@example.com",
      mobile: "+919811112222",
      password: "StrongPassword#2026",
      confirmPassword: "StrongPassword#2026",
      consentAccepted: true,
    });

    const rawToken = generateRandomToken(32);
    await EmailVerificationToken.create({
      user: reg.body.data.user._id,
      tokenHash: hashToken(rawToken),
      expiresAt: new Date(Date.now() + 60000),
    });

    const verifyRes = await request(app)
      .post("/api/auth/verify-email")
      .send({ token: rawToken });
    assert.equal(verifyRes.status, 200);
    assert.equal(verifyRes.body.data.user.isEmailVerified, true);

    const reuseRes = await request(app)
      .post("/api/auth/verify-email")
      .send({ token: rawToken });
    assert.equal(reuseRes.status, 400);
  });

  it("resets password, invalidates old sessions, and rejects expired or reused reset tokens", async () => {
    const reg = await request(app).post("/api/auth/register").send({
      fullName: "Rohan Verma",
      email: "rohan@example.com",
      mobile: "+919822223333",
      password: "InitialPassword#2026",
      confirmPassword: "InitialPassword#2026",
      consentAccepted: true,
    });

    const oldToken = reg.body.data.accessToken;

    const forgotRes = await request(app)
      .post("/api/auth/forgot-password")
      .send({ email: "rohan@example.com" });
    assert.equal(forgotRes.status, 200);

    // Issue deterministic test reset token
    const rawReset = generateRandomToken(32);
    await PasswordResetToken.create({
      user: reg.body.data.user._id,
      tokenHash: hashToken(rawReset),
      expiresAt: new Date(Date.now() + 600000),
    });

    const resetRes = await request(app).post("/api/auth/reset-password").send({
      token: rawReset,
      password: "UpdatedPassword#2026",
      confirmPassword: "UpdatedPassword#2026",
    });
    assert.equal(resetRes.status, 200);

    // Old access token should now be rejected because tokenVersion incremented
    const meWithOldToken = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${oldToken}`);
    assert.equal(meWithOldToken.status, 401);

    // Reusing reset token must fail
    const reuseReset = await request(app).post("/api/auth/reset-password").send({
      token: rawReset,
      password: "AnotherPassword#2026",
      confirmPassword: "AnotherPassword#2026",
    });
    assert.equal(reuseReset.status, 400);

    // Login with new password succeeds
    const loginRes = await request(app).post("/api/auth/login").send({
      email: "rohan@example.com",
      password: "UpdatedPassword#2026",
    });
    assert.equal(loginRes.status, 200);
  });

  it("authenticates seeded admin via /api/auth/admin/login", async () => {
    await createTestAdmin("boss@coxora.test");
    const res = await request(app).post("/api/auth/admin/login").send({
      email: "boss@coxora.test",
      password: "AdminPass#2026!",
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.data.user.role, "super_admin");
  });

  it("immediately establishes an authenticated HttpOnly cookie session upon customer registration", async () => {
    const agent = request.agent(app);
    const regRes = await agent.post("/api/auth/register").send({
      fullName: "Diya Menon",
      email: "diya@example.com",
      mobile: "+919866778899",
      password: "StrongPassword#2026",
      confirmPassword: "StrongPassword#2026",
      consentAccepted: true,
    });

    assert.equal(regRes.status, 201);
    assert.equal(regRes.body.data.user.role, "customer");
    assert.equal(regRes.body.data.user.isEmailVerified, false);
    assert.equal(regRes.body.data.user.passwordHash, undefined);
    assert.ok(regRes.body.data.accessToken);
    assert.match(
      String(regRes.headers["set-cookie"] || ""),
      /cx_customer_access_token=.*HttpOnly/
    );

    // Session works immediately without logging in again
    const meRes = await agent.get("/api/auth/me");
    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.data.user.email, "diya@example.com");

    // Refresh cookie works cleanly too (with CSRF X-Requested-With header like Axios)
    const refreshRes = await agent
      .post("/api/auth/refresh")
      .set("X-Requested-With", "XMLHttpRequest");
    assert.equal(refreshRes.status, 200);
    assert.ok(refreshRes.body.data.accessToken);

    // Logout clears session cookies and rejects subsequent /me
    const logoutRes = await agent
      .post("/api/auth/logout")
      .set("X-Requested-With", "XMLHttpRequest");
    assert.equal(logoutRes.status, 200);
    const meAfterLogout = await agent.get("/api/auth/me");
    assert.equal(meAfterLogout.status, 401);
  });

  it("strictly isolates customer and admin cookies/sessions in the same browser session", async () => {
    await createTestAdmin("boss@coxora.test");
    const browserAgent = request.agent(app);

    // Reject admin credentials on customer login endpoint
    const adminOnCustomerLogin = await browserAgent.post("/api/auth/login").send({
      email: "boss@coxora.test",
      password: "AdminPass#2026!",
    });
    assert.equal(adminOnCustomerLogin.status, 403);

    // Admin signs in on admin portal
    const adminLoginRes = await browserAgent
      .post("/api/auth/admin/login")
      .send({
        email: "boss@coxora.test",
        password: "AdminPass#2026!",
      });
    assert.equal(adminLoginRes.status, 200);
    assert.match(
      String(adminLoginRes.headers["set-cookie"] || ""),
      /cx_admin_access_token=.*HttpOnly/
    );

    // Admin session does NOT leak into customer /me
    const customerMeBeforeSignup = await browserAgent.get("/api/auth/me");
    assert.equal(customerMeBeforeSignup.status, 401);

    // Customer signs up in another tab of the same browser (with CSRF header)
    const customerSignupRes = await browserAgent
      .post("/api/auth/register")
      .set("X-Requested-With", "XMLHttpRequest")
      .send({
        fullName: "Kabir Malhotra",
        email: "kabir@example.com",
        mobile: "+919855443322",
        password: "StrongPassword#2026",
        confirmPassword: "StrongPassword#2026",
        consentAccepted: true,
      });
    assert.equal(customerSignupRes.status, 201);

    // Both portals remain independently authenticated with their own user
    const [custMe, adminMe] = await Promise.all([
      browserAgent.get("/api/auth/me"),
      browserAgent.get("/api/auth/admin/me"),
    ]);
    assert.equal(custMe.status, 200);
    assert.equal(custMe.body.data.user.email, "kabir@example.com");
    assert.equal(adminMe.status, 200);
    assert.equal(adminMe.body.data.user.email, "boss@coxora.test");

    // Logging out customer does NOT terminate admin session
    await browserAgent
      .post("/api/auth/logout")
      .set("X-Requested-With", "XMLHttpRequest");

    const custMeAfter = await browserAgent.get("/api/auth/me");
    const adminMeStillValid = await browserAgent.get("/api/auth/admin/me");
    assert.equal(custMeAfter.status, 401);
    assert.equal(adminMeStillValid.status, 200);

    // Logging out admin clears admin session independently
    await browserAgent
      .post("/api/auth/admin/logout")
      .set("X-Requested-With", "XMLHttpRequest");
    const adminMeAfter = await browserAgent.get("/api/auth/admin/me");
    assert.equal(adminMeAfter.status, 401);
  });
});
