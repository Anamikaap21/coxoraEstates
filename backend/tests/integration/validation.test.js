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
  createTestCategory,
} from "../setup.js";

describe("Comprehensive API & Schema Validation Tests", () => {
  let adminToken;
  let customerToken;
  let category;

  before(async () => {
    await connectTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();
    await createTestAdmin();
    category = await createTestCategory({ name: "Apartments", slug: "apartments" });

    const adminLogin = await request(app).post("/api/auth/admin/login").send({
      email: "admin@coxora.test",
      password: "AdminPass#2026!",
    });
    adminToken = adminLogin.body.data.accessToken;

    const reg = await request(app).post("/api/auth/register").send({
      fullName: "Neha Kulkarni",
      email: "neha@example.com",
      mobile: "9876543210",
      password: "StrongPassword#2026",
      confirmPassword: "StrongPassword#2026",
      consentAccepted: true,
    });
    customerToken = reg.body.data.accessToken;
    // Normalized E.164 format check
    assert.equal(reg.body.data.user.mobile, "+919876543210");
  });

  after(async () => {
    await closeTestDB();
  });

  it("rejects whitespace names, invalid emails, invalid Indian mobile numbers, and weak/mismatched passwords", async () => {
    const res = await request(app).post("/api/auth/register").send({
      fullName: "   ",
      email: "bad email@",
      mobile: "1234567890",
      password: "short",
      confirmPassword: "different",
      consentAccepted: false,
    });

    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.ok(res.body.errors.fullName);
    assert.ok(res.body.errors.email);
    assert.ok(res.body.errors.mobile);
    assert.ok(res.body.errors.password);
    assert.ok(res.body.errors.consentAccepted);

    const mismatchRes = await request(app).post("/api/auth/register").send({
      fullName: "Neha Kulkarni",
      email: "mismatch@example.com",
      mobile: "9876543210",
      password: "StrongPassword#2026",
      confirmPassword: "DifferentPassword#2026",
      consentAccepted: true,
    });
    assert.equal(mismatchRes.status, 400);
    assert.ok(mismatchRes.body.errors.confirmPassword);

    // Reject 5-character password, accept 6-character valid password
    const fiveCharRes = await request(app).post("/api/auth/register").send({
      fullName: "Kiran Verma",
      email: "fivechar@example.com",
      mobile: "9876543211",
      password: "Ab#12",
      confirmPassword: "Ab#12",
      consentAccepted: true,
    });
    assert.equal(fiveCharRes.status, 400);
    assert.match(fiveCharRes.body.errors.password, /at least 6 characters/i);

    const sixCharRes = await request(app).post("/api/auth/register").send({
      fullName: "Kiran Verma",
      email: "sixchar@example.com",
      mobile: "9876543211",
      password: "Ab#12c",
      confirmPassword: "Ab#12c",
      consentAccepted: true,
    });
    assert.equal(sixCharRes.status, 201);
  });

  it("enforces property cross-field validation, PIN rules, ObjectId params, and search budget range checks", async () => {
    const badProp = await request(app)
      .post("/api/admin/properties")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        title: "Aurelia Sky",
        category: String(category._id),
        listingPurpose: "sale",
        shortDescription: "Modern luxury apartment overlooking greens.",
        description: "Expansive sun-drenched corner residence with private lift lobby.",
        price: 0, // Invalid for sale
        city: "Noida",
        state: "UP",
        locality: "Sector 150",
        fullAddress: "Plot 5, Sector 150, Noida",
        pinCode: "011001", // Cannot start with 0
        carpetArea: 2200,
        floorNumber: 12,
        totalFloors: 8, // Exceeds totalFloors
        videoUrl: "javascript:alert(1)",
      });

    assert.equal(badProp.status, 400);
    assert.ok(badProp.body.errors.price);
    assert.ok(badProp.body.errors.pinCode);
    assert.ok(badProp.body.errors.floorNumber);
    assert.ok(badProp.body.errors.videoUrl);

    const badIdRes = await request(app)
      .get("/api/admin/properties/not-a-valid-object-id")
      .set("Authorization", `Bearer ${adminToken}`);
    assert.equal(badIdRes.status, 400);

    const badFilterRes = await request(app)
      .get("/api/properties")
      .query({ minBudget: 50000000, maxBudget: 10000000 });
    assert.equal(badFilterRes.status, 400);
    assert.ok(badFilterRes.body.errors.minBudget);

    // Creating property without developer/project name works & editing preserves historical names
    const createWithLegacy = await request(app)
      .post("/api/admin/properties")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        title: "Legacy Heritage Villa",
        category: String(category._id),
        listingPurpose: "sale",
        shortDescription: "Modern luxury villa with private garden.",
        description: "Expansive modern luxury villa built with limestone facades.",
        builderName: "Historical Builders",
        projectName: "Heritage enclave",
        price: 25000000,
        city: "Noida",
        state: "UP",
        locality: "Sector 150",
        fullAddress: "Plot 7, Sector 150, Noida",
        carpetArea: 3200,
      });
    assert.equal(createWithLegacy.status, 201);
    const createdPropId = createWithLegacy.body.data.property._id;

    // PATCH without builderName/projectName preserves historical values
    const patchRes = await request(app)
      .patch(`/api/admin/properties/${createdPropId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ title: "Updated Heritage Villa" });
    assert.equal(patchRes.status, 200);
    assert.equal(patchRes.body.data.property.title, "Updated Heritage Villa");
    assert.equal(patchRes.body.data.property.builderName, "Historical Builders");
    assert.equal(patchRes.body.data.property.projectName, "Heritage enclave");
  });

  it("rejects past site visit dates, unsafe settings URLs, invalid report ranges, unsupported uploads (415), and missing rejection reasons", async () => {
    // Valid property for visit test
    const propRes = await request(app)
      .post("/api/admin/properties")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        title: "Sunlit Boulevard Residences",
        category: String(category._id),
        listingPurpose: "sale",
        shortDescription: "Contemporary sunlit residences in Sector 128.",
        description: "Premium golf-facing luxury residences with landscaped greens.",
        price: 18500000,
        city: "Noida",
        state: "UP",
        locality: "Sector 128",
        fullAddress: "Tower A, Sector 128, Noida",
        carpetArea: 2400,
        publicationStatus: "published",
      });
    const propId = propRes.body.data.property._id;

    // Past site visit date rejected
    const pastVisit = await request(app).post("/api/site-visits").send({
      propertyId: propId,
      visitorName: "Kiran Deshmukh",
      visitorEmail: "kiran@example.com",
      visitorMobile: "+919876543211",
      preferredDate: "2020-01-15",
      preferredTime: "10:00 AM - 11:00 AM",
    });
    assert.equal(pastVisit.status, 400);
    assert.ok(pastVisit.body.errors.preferredDate);

    // Unsafe URL in settings rejected
    const badSettings = await request(app)
      .patch("/api/admin/settings")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        socialLinks: { instagram: "javascript:alert(1)" },
      });
    assert.equal(badSettings.status, 400);

    // Invalid report date range rejected
    const badReport = await request(app)
      .get("/api/admin/reports")
      .query({ type: "bookings", startDate: "2026-06-10", endDate: "2026-05-01" })
      .set("Authorization", `Bearer ${adminToken}`);
    assert.equal(badReport.status, 400);
    assert.ok(badReport.body.errors.endDate);

    // Unsupported document upload mime rejected with 415
    const badMime = await request(app)
      .post("/api/documents/upload")
      .set("Authorization", `Bearer ${customerToken}`)
      .field("documentType", "identity_proof")
      .field("title", "Executable Test")
      .attach("document", Buffer.from("echo evil"), {
        filename: "script.exe",
        contentType: "application/x-msdownload",
      });
    assert.equal(badMime.status, 415);

    // Invalid Aadhaar checksum rejected
    const badAadhaar = await request(app)
      .post("/api/documents/upload")
      .set("Authorization", `Bearer ${customerToken}`)
      .field("documentType", "identity_proof")
      .field("title", "Invalid Aadhaar")
      .field("identifierNumber", "234567890123")
      .attach("document", createSyntheticPdfBuffer(), "id.pdf");
    assert.equal(badAadhaar.status, 400);
    assert.ok(badAadhaar.body.errors.identifierNumber);

    // Valid upload followed by rejection without reason blocked
    const goodUpload = await request(app)
      .post("/api/documents/upload")
      .set("Authorization", `Bearer ${customerToken}`)
      .field("documentType", "identity_proof")
      .field("title", "Valid PAN Sample")
      .field("identifierNumber", "ABCDE1234F")
      .attach("document", createSyntheticPdfBuffer(), "pan.pdf");
    assert.equal(goodUpload.status, 201);

    const rejectNoReason = await request(app)
      .patch(`/api/admin/documents/${goodUpload.body.data.document._id}/verify`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "rejected", rejectionReason: "" });
    assert.equal(rejectNoReason.status, 400);
    assert.ok(rejectNoReason.body.errors.rejectionReason);

    // Obsolete admin banner content write endpoint returns 410 while public content endpoints stay active
    const disabledBannerPost = await request(app)
      .post("/api/admin/content/banners")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ title: "Obsolete" });
    assert.equal(disabledBannerPost.status, 410);

    const publicBanners = await request(app).get("/api/content/banners");
    assert.equal(publicBanners.status, 200);
  });
});
