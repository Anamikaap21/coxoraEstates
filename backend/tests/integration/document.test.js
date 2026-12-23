import assert from "node:assert/strict";
import { after, before, beforeEach, describe, it } from "node:test";
import request from "supertest";
import app from "../../src/app.js";
import {
  clearTestDB,
  closeTestDB,
  connectTestDB,
  createSyntheticPdfBuffer,
  createTestAdmin,
} from "../setup.js";

describe("Encrypted Document Upload & Verification Integration Tests", () => {
  let adminToken;
  let ownerToken;
  let otherCustomerToken;

  before(async () => {
    await connectTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();
    await createTestAdmin();

    const adminLogin = await request(app).post("/api/auth/admin/login").send({
      email: "admin@coxora.test",
      password: "AdminPass#2026!",
    });
    adminToken = adminLogin.body.data.accessToken;

    const owner = await request(app).post("/api/auth/register").send({
      fullName: "Doc Owner",
      email: "owner@example.com",
      mobile: "+919833334444",
      password: "StrongPassword#2026",
      confirmPassword: "StrongPassword#2026",
      consentAccepted: true,
    });
    ownerToken = owner.body.data.accessToken;

    const other = await request(app).post("/api/auth/register").send({
      fullName: "Other User",
      email: "other@example.com",
      mobile: "+919833335555",
      password: "StrongPassword#2026",
      confirmPassword: "StrongPassword#2026",
      consentAccepted: true,
    });
    otherCustomerToken = other.body.data.accessToken;
  });

  after(async () => {
    await closeTestDB();
  });

  it("encrypts private documents, blocks IDOR access, supports admin rejection and customer resubmission", async () => {
    const uploadRes = await request(app)
      .post("/api/documents/upload")
      .set("Authorization", `Bearer ${ownerToken}`)
      .field("documentType", "identity_proof")
      .field("title", "Synthetic Passport PDF")
      .field("identifierNumber", "PASS987654")
      .attach("document", createSyntheticPdfBuffer(), "passport.pdf");

    assert.equal(uploadRes.status, 201);
    const doc = uploadRes.body.data.document;
    assert.equal(doc.maskedIdentifier, "******7654");
    assert.equal(doc.storageKey, undefined);

    // Owner can stream decrypted document
    const ownerAccess = await request(app)
      .get(`/api/documents/${doc._id}/access`)
      .set("Authorization", `Bearer ${ownerToken}`);
    assert.equal(ownerAccess.status, 200);
    assert.match(ownerAccess.headers["content-type"], /application\/pdf/);

    // Other customer must be blocked (403)
    const idorRes = await request(app)
      .get(`/api/documents/${doc._id}/access`)
      .set("Authorization", `Bearer ${otherCustomerToken}`);
    assert.equal(idorRes.status, 403);

    // Admin rejects and requests resubmission
    const rejectRes = await request(app)
      .patch(`/api/admin/documents/${doc._id}/verify`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        status: "resubmission_required",
        rejectionReason: "Corner cropped",
      });
    assert.equal(rejectRes.status, 200);
    assert.equal(rejectRes.body.data.document.status, "resubmission_required");

    // Owner resubmits
    const resubRes = await request(app)
      .patch(`/api/documents/${doc._id}/resubmit`)
      .set("Authorization", `Bearer ${ownerToken}`)
      .attach("document", createSyntheticPdfBuffer(), "passport-clear.pdf");
    assert.equal(resubRes.status, 200);
    assert.equal(resubRes.body.data.document.status, "pending");

    // Admin approves
    const approveRes = await request(app)
      .patch(`/api/admin/documents/${doc._id}/verify`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        status: "verified",
        adminRemarks: "Verified manually",
      });
    assert.equal(approveRes.status, 200);
    assert.equal(approveRes.body.data.document.status, "verified");
  });
});
