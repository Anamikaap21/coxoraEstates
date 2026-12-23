import assert from "node:assert/strict";
import { after, before, beforeEach, describe, it } from "node:test";
import request from "supertest";
import app from "../../src/app.js";
import {
  clearTestDB,
  closeTestDB,
  connectTestDB,
  createTestAdmin,
  createTestCategory,
} from "../setup.js";

describe("Enquiry, Sell Request, Site Visit & Reports Integration Tests", () => {
  let adminToken;
  let customerToken;
  let category;

  before(async () => {
    await connectTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();
    await createTestAdmin();
    category = await createTestCategory({ name: "Independent Houses", slug: "independent-houses" });

    const adminLogin = await request(app).post("/api/auth/admin/login").send({
      email: "admin@coxora.test",
      password: "AdminPass#2026!",
    });
    adminToken = adminLogin.body.data.accessToken;

    const cust = await request(app).post("/api/auth/register").send({
      fullName: "Seller Client",
      email: "seller@example.com",
      mobile: "+919844445555",
      password: "StrongPassword#2026",
      confirmPassword: "StrongPassword#2026",
      consentAccepted: true,
    });
    customerToken = cust.body.data.accessToken;
  });

  after(async () => {
    await closeTestDB();
  });

  it("handles public enquiry + admin follow-ups, sell request conversion to draft, and CSV report export", async () => {
    // Public enquiry without login
    const enqRes = await request(app).post("/api/enquiries").send({
      fullName: "Vikram Rao",
      email: "vikram@example.com",
      mobile: "+919855556666",
      enquiryType: "buy_property",
      preferredLocation: "Bengaluru",
      budgetRange: "3 Cr",
      message: "Looking for an independent house in Indiranagar.",
      consentAccepted: true,
    });
    assert.equal(enqRes.status, 201);
    assert.match(enqRes.body.data.enquiryCode, /^CX-ENQ-\d{6}$/);

    // Admin adds follow-up
    const followRes = await request(app)
      .post(`/api/admin/enquiries/${enqRes.body.data.enquiry._id}/follow-ups`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        note: "Spoke with client; scheduling options.",
        status: "contacted",
      });
    assert.equal(followRes.status, 201);
    assert.equal(followRes.body.data.enquiry.followUps.length, 1);

    // Customer submits sell request
    const srRes = await request(app)
      .post("/api/sell-requests")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({
        ownerName: "Seller Client",
        email: "seller@example.com",
        mobile: "+919844445555",
        propertyTitle: "Indiranagar Corner Residence",
        category: String(category._id),
        fullAddress: "44 100 Feet Road, Indiranagar",
        city: "Bengaluru",
        locality: "Indiranagar",
        propertyArea: 3200,
        areaUnit: "sq.ft",
        expectedPrice: 38000000,
        description: "Corner freehold house with private garden and dual parking.",
        ownershipDetails: "Sole freehold title deed registered in 2019",
        consentAccepted: true,
      });
    assert.equal(srRes.status, 201);
    const srId = srRes.body.data.sellRequest._id;

    // Approve & convert to draft property listing
    await request(app)
      .patch(`/api/admin/sell-requests/${srId}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "approved", adminRemarks: "Inspection passed" })
      .expect(200);

    const convertRes = await request(app)
      .post(`/api/admin/sell-requests/${srId}/convert`)
      .set("Authorization", `Bearer ${adminToken}`);
    assert.equal(convertRes.status, 201);
    assert.equal(convertRes.body.data.property.publicationStatus, "draft");

    // Duplicate conversion prevented
    const dupConvert = await request(app)
      .post(`/api/admin/sell-requests/${srId}/convert`)
      .set("Authorization", `Bearer ${adminToken}`);
    assert.equal(dupConvert.status, 409);

    // Admin dashboard and CSV report work
    const dashRes = await request(app)
      .get("/api/admin/dashboard")
      .set("Authorization", `Bearer ${adminToken}`);
    assert.equal(dashRes.status, 200);
    assert.equal(dashRes.body.data.stats.totalProperties, 1);

    const csvRes = await request(app)
      .get("/api/admin/reports")
      .query({ type: "enquiries", format: "csv" })
      .set("Authorization", `Bearer ${adminToken}`);
    assert.equal(csvRes.status, 200);
    assert.match(csvRes.text, /CX-ENQ-000001/);
  });
});
