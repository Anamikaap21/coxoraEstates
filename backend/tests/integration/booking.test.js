import assert from "node:assert/strict";
import { after, before, beforeEach, describe, it } from "node:test";
import request from "supertest";
import app from "../../src/app.js";
import Property from "../../src/models/Property.js";
import {
  clearTestDB,
  closeTestDB,
  connectTestDB,
  createSyntheticPdfBuffer,
  createTestAdmin,
  createTestCategory,
} from "../setup.js";

const attachBookingMultipart = (token, propertyId, customerInfo, docs = null) => {
  const meta = docs || [
    { documentType: "identity_proof", title: "Government ID Sample" },
    { documentType: "address_proof", title: "Address Proof Sample" },
  ];
  let req = request(app)
    .post("/api/bookings")
    .set("Authorization", `Bearer ${token}`)
    .field("propertyId", String(propertyId))
    .field("customerInfo", JSON.stringify(customerInfo))
    .field("consentAccepted", "true")
    .field("documentMeta", JSON.stringify(meta));

  for (const item of meta) {
    req = req.attach(
      "documents",
      item.buffer || createSyntheticPdfBuffer(),
      item.filename || `${item.documentType}.pdf`
    );
  }
  return req;
};

describe("Booking Workflow & Concurrency Integration Tests", () => {
  let adminToken;
  let customer1Token;
  let customer2Token;
  let property;

  before(async () => {
    await connectTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();
    await createTestAdmin();
    const category = await createTestCategory();

    const adminLogin = await request(app).post("/api/auth/admin/login").send({
      email: "admin@coxora.test",
      password: "AdminPass#2026!",
    });
    adminToken = adminLogin.body.data.accessToken;

    const c1 = await request(app).post("/api/auth/register").send({
      fullName: "Customer One",
      email: "c1@example.com",
      mobile: "+919800000001",
      password: "StrongPassword#2026",
      confirmPassword: "StrongPassword#2026",
      consentAccepted: true,
    });
    customer1Token = c1.body.data.accessToken;

    const c2 = await request(app).post("/api/auth/register").send({
      fullName: "Customer Two",
      email: "c2@example.com",
      mobile: "+919800000002",
      password: "StrongPassword#2026",
      confirmPassword: "StrongPassword#2026",
      consentAccepted: true,
    });
    customer2Token = c2.body.data.accessToken;

    const propRes = await request(app)
      .post("/api/admin/properties")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        title: "Skyline Residence 12B",
        category: String(category._id),
        listingPurpose: "sale",
        shortDescription: "Modern penthouse apartment with skyline terrace.",
        description: "Verified luxury unit managed directly by Coxora Estates.",
        price: 22000000,
        city: "Mumbai",
        state: "Maharashtra",
        locality: "Worli",
        fullAddress: "Tower B, Worli Sea Face",
        carpetArea: 2100,
        publicationStatus: "published",
        availabilityStatus: "available",
      });
    property = propRes.body.data.property;
  });

  after(async () => {
    await closeTestDB();
  });

  it("enforces mandatory booking documents, blocks premature confirmation, and marks property sold on completion", async () => {
    const c1Info = {
      fullName: "Customer One",
      email: "c1@example.com",
      mobile: "+919800000001",
      residentialAddress: "12 Marine Drive, Mumbai",
      city: "Mumbai",
      state: "Maharashtra",
      pinCode: "400001",
    };

    // Direct JSON API call without documents must be rejected
    const missingAllDocs = await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${customer1Token}`)
      .send({
        propertyId: property._id,
        customerInfo: c1Info,
        consentAccepted: true,
      });
    assert.equal(missingAllDocs.status, 400);
    assert.ok(missingAllDocs.body.errors["docs.identity_proof"]);
    assert.ok(missingAllDocs.body.errors["docs.address_proof"]);

    // Partial mandatory upload (missing address_proof) must be rejected
    const missingOneDoc = await attachBookingMultipart(customer1Token, property._id, c1Info, [
      { documentType: "identity_proof", title: "Only ID" },
    ]);
    assert.equal(missingOneDoc.status, 400);
    assert.ok(missingOneDoc.body.errors["docs.address_proof"]);

    // Empty file must be rejected
    const emptyFileDoc = await attachBookingMultipart(customer1Token, property._id, c1Info, [
      { documentType: "identity_proof", title: "Empty", buffer: Buffer.alloc(0) },
      { documentType: "address_proof", title: "Address" },
    ]);
    assert.equal(emptyFileDoc.status, 400);

    // Unsupported MIME type must be rejected (415)
    const badMimeDoc = await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${customer1Token}`)
      .field("propertyId", String(property._id))
      .field("customerInfo", JSON.stringify(c1Info))
      .field("consentAccepted", "true")
      .field("documentMeta", JSON.stringify([{ documentType: "identity_proof" }]))
      .attach("documents", Buffer.from("echo evil"), {
        filename: "script.exe",
        contentType: "application/x-msdownload",
      });
    assert.equal(badMimeDoc.status, 415);

    // Complete booking with all mandatory documents succeeds
    const b1 = await attachBookingMultipart(customer1Token, property._id, c1Info);
    assert.equal(b1.status, 201);
    assert.equal(b1.body.data.booking.status, "document_verification_pending");
    assert.match(b1.body.data.booking.bookingCode, /^CX-BK-\d{6}$/);

    // Same customer cannot submit duplicate active booking for same property
    const dup = await attachBookingMultipart(customer1Token, property._id, c1Info);
    assert.equal(dup.status, 409);

    // Second customer submits initial booking request with mandatory documents
    const b2 = await attachBookingMultipart(customer2Token, property._id, {
      ...c1Info,
      fullName: "Customer Two",
      email: "c2@example.com",
      mobile: "+919800000002",
    });
    assert.equal(b2.status, 201);

    const b1Id = b1.body.data.booking._id;
    const b2Id = b2.body.data.booking._id;

    // Customer 2 cannot view Customer 1's booking
    const idorCheck = await request(app)
      .get(`/api/bookings/my/${b1Id}`)
      .set("Authorization", `Bearer ${customer2Token}`);
    assert.equal(idorCheck.status, 404);

    // Admin list shows documentCount = 2 and pending verification status
    const adminListRes = await request(app)
      .get("/api/admin/bookings")
      .set("Authorization", `Bearer ${adminToken}`);
    assert.equal(adminListRes.status, 200);
    const listedB1 = adminListRes.body.data.items.find((b) => String(b._id) === b1Id);
    assert.equal(listedB1.documentCount, 2);
    assert.equal(listedB1.documentVerificationStatus, "pending");

    // Admin CANNOT mark documents_verified or confirm before verifying mandatory documents
    const prematureVerify = await request(app)
      .patch(`/api/admin/bookings/${b1Id}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "documents_verified" });
    assert.equal(prematureVerify.status, 400);

    // Fetch b1 docs and verify each one
    const b1Details = await request(app)
      .get(`/api/admin/bookings/${b1Id}`)
      .set("Authorization", `Bearer ${adminToken}`);
    assert.equal(b1Details.body.data.documents.length, 2);

    for (const doc of b1Details.body.data.documents) {
      await request(app)
        .patch(`/api/admin/documents/${doc._id}/verify`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ status: "verified", adminRemarks: "Clear sample verified" })
        .expect(200);
    }

    // All required docs verified automatically transitions b1 to documents_verified
    const b1AfterDocs = await request(app)
      .get(`/api/admin/bookings/${b1Id}`)
      .set("Authorization", `Bearer ${adminToken}`);
    assert.equal(b1AfterDocs.body.data.booking.status, "documents_verified");
    assert.equal(
      b1AfterDocs.body.data.booking.documentVerificationStatus,
      "verified"
    );

    const confirm1 = await request(app)
      .patch(`/api/admin/bookings/${b1Id}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "confirmed", remarks: "Reservation confirmed" });
    assert.equal(confirm1.status, 200);

    // Verify b2 docs so only concurrency check (409) prevents b2 confirmation
    const b2Details = await request(app)
      .get(`/api/admin/bookings/${b2Id}`)
      .set("Authorization", `Bearer ${adminToken}`);
    for (const doc of b2Details.body.data.documents) {
      await request(app)
        .patch(`/api/admin/documents/${doc._id}/verify`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ status: "verified" })
        .expect(200);
    }

    const confirm2 = await request(app)
      .patch(`/api/admin/bookings/${b2Id}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "confirmed" });
    assert.equal(confirm2.status, 409);

    // Record offline payment on b1
    const payRes = await request(app)
      .post(`/api/admin/bookings/${b1Id}/payments`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        amount: 2000000,
        paymentDate: "2026-12-22",
        paymentMethod: "neft_rtgs",
        paymentReference: "UTR123456789",
        paymentStatus: "verified",
      });
    assert.equal(payRes.status, 201);

    // Complete b1 -> property availability becomes 'sold'
    const completeRes = await request(app)
      .patch(`/api/admin/bookings/${b1Id}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "completed" });
    assert.equal(completeRes.status, 200);

    const updatedProp = await Property.findById(property._id);
    assert.equal(updatedProp.availabilityStatus, "sold");
  });

  it("syncs document rejection and customer resubmission before allowing booking confirmation", async () => {
    const bRes = await attachBookingMultipart(customer1Token, property._id, {
      fullName: "Customer One",
      email: "c1@example.com",
      mobile: "+919800000001",
      residentialAddress: "12 Marine Drive, Mumbai",
    });
    assert.equal(bRes.status, 201);
    const bookingId = bRes.body.data.booking._id;

    const details1 = await request(app)
      .get(`/api/admin/bookings/${bookingId}`)
      .set("Authorization", `Bearer ${adminToken}`);
    const [doc1, doc2] = details1.body.data.documents;

    // Verify doc2, reject doc1 with reason
    await request(app)
      .patch(`/api/admin/documents/${doc2._id}/verify`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "verified" })
      .expect(200);

    await request(app)
      .patch(`/api/admin/documents/${doc1._id}/verify`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        status: "rejected",
        rejectionReason: "Blurry scan uploaded, please replace",
      })
      .expect(200);

    const detailsRejected = await request(app)
      .get(`/api/bookings/my/${bookingId}`)
      .set("Authorization", `Bearer ${customer1Token}`);
    assert.equal(
      detailsRejected.body.data.booking.status,
      "document_resubmission_required"
    );
    assert.equal(
      detailsRejected.body.data.booking.documentVerificationStatus,
      "resubmission_required"
    );

    // Confirmation remains blocked while rejected
    const blockedConfirm = await request(app)
      .patch(`/api/admin/bookings/${bookingId}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "confirmed" });
    assert.equal(blockedConfirm.status, 400);

    // Customer resubmits doc1 -> returns to document_verification_pending
    await request(app)
      .patch(`/api/documents/${doc1._id}/resubmit`)
      .set("Authorization", `Bearer ${customer1Token}`)
      .attach("document", createSyntheticPdfBuffer(), "clear-id.pdf")
      .expect(200);

    const detailsResubmitted = await request(app)
      .get(`/api/bookings/my/${bookingId}`)
      .set("Authorization", `Bearer ${customer1Token}`);
    assert.equal(
      detailsResubmitted.body.data.booking.status,
      "document_verification_pending"
    );

    // Admin verifies resubmitted doc1 -> booking moves to documents_verified and can now confirm
    await request(app)
      .patch(`/api/admin/documents/${doc1._id}/verify`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "verified" })
      .expect(200);

    const confirmRes = await request(app)
      .patch(`/api/admin/bookings/${bookingId}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "confirmed" });
    assert.equal(confirmRes.status, 200);
    assert.equal(confirmRes.body.data.booking.status, "confirmed");
  });
});
