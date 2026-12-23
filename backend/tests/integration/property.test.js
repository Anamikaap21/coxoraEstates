import assert from "node:assert/strict";
import { after, before, beforeEach, describe, it } from "node:test";
import request from "supertest";
import app from "../../src/app.js";
import {
  clearTestDB,
  closeTestDB,
  connectTestDB,
  createSyntheticPngBuffer,
  createTestAdmin,
  createTestCategory,
} from "../setup.js";

describe("Property & Category CRUD Integration Tests", () => {
  let adminToken;
  let category;

  before(async () => {
    await connectTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();
    await createTestAdmin();
    category = await createTestCategory({ name: "Villas", slug: "villas" });
    const login = await request(app).post("/api/auth/admin/login").send({
      email: "admin@coxora.test",
      password: "AdminPass#2026!",
    });
    adminToken = login.body.data.accessToken;
  });

  after(async () => {
    await closeTestDB();
  });

  it("creates draft property, uploads image, publishes, filters, and prevents deleting category in use", async () => {
    const createRes = await request(app)
      .post("/api/admin/properties")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        title: "The Aurelia Estate Villa",
        category: String(category._id),
        listingPurpose: "sale",
        shortDescription: "Luxury 4 bedroom garden villa in Sector 42.",
        description:
          "Expansive modern residence with private courtyard, sunlit living areas, and verified freehold title.",
        price: 45000000,
        city: "Gurugram",
        state: "Haryana",
        locality: "Sector 42",
        fullAddress: "Plot 14, Golf Course Road, Sector 42",
        carpetArea: 3800,
        builtUpArea: 4500,
        bedrooms: 4,
        bathrooms: 5,
        publicationStatus: "draft",
      });

    assert.equal(createRes.status, 201);
    const prop = createRes.body.data.property;
    assert.match(prop.propertyCode, /^CX-PROP-\d{6}$/);

    // Draft property must NOT appear on public listing
    const publicBefore = await request(app).get("/api/properties");
    assert.equal(publicBefore.body.data.items.length, 0);

    // Upload synthetic PNG image
    const imgRes = await request(app)
      .post(`/api/admin/properties/${prop._id}/images`)
      .set("Authorization", `Bearer ${adminToken}`)
      .attach("images", createSyntheticPngBuffer(), "villa.png");

    assert.equal(imgRes.status, 200);
    assert.equal(imgRes.body.data.property.images.length, 1);
    assert.equal(imgRes.body.data.property.images[0].isCover, true);

    // Publish property
    const pubRes = await request(app)
      .patch(`/api/admin/properties/${prop._id}/publish`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ publicationStatus: "published" });
    assert.equal(pubRes.status, 200);

    // Public listing + filters now find it
    const publicAfter = await request(app)
      .get("/api/properties")
      .query({ purpose: "sale", location: "Gurugram", bedrooms: 4 });
    assert.equal(publicAfter.status, 200);
    assert.equal(publicAfter.body.data.items.length, 1);

    // Cannot delete category referenced by active property
    const delCatRes = await request(app)
      .delete(`/api/admin/categories/${category._id}`)
      .set("Authorization", `Bearer ${adminToken}`);
    assert.equal(delCatRes.status, 409);

    // Delete image cleanly
    const imageId = imgRes.body.data.property.images[0]._id;
    const delImgRes = await request(app)
      .delete(`/api/admin/properties/${prop._id}/images/${imageId}`)
      .set("Authorization", `Bearer ${adminToken}`);
    assert.equal(delImgRes.status, 200);
    assert.equal(delImgRes.body.data.property.images.length, 0);
  });
});
