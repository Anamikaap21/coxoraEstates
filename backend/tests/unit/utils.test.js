import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { validateFileMagicBytes } from "../../src/middleware/uploadMiddleware.js";
import { maskIdentifier, sanitizeNoSql } from "../../src/utils/sanitize.js";
import slugify from "../../src/utils/slugify.js";

describe("Backend Utility Unit Tests", () => {
  it("slugifies titles safely", () => {
    assert.equal(slugify("The Aurelia Villa — Sector 42!"), "the-aurelia-villa-sector-42");
  });

  it("strips MongoDB operator keys recursively", () => {
    const dirty = { email: "a@b.com", $gt: "", nested: { "a.b": 1, ok: 2 } };
    const clean = sanitizeNoSql(dirty);
    assert.equal(clean.$gt, undefined);
    assert.equal(clean.nested["a.b"], undefined);
    assert.equal(clean.nested.ok, 2);
  });

  it("masks sensitive identifiers leaving only last 4 chars", () => {
    assert.equal(maskIdentifier("ABCDE1234F"), "******234F");
  });

  it("validates PNG and PDF magic bytes accurately", () => {
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a]);
    const fakePng = Buffer.from("not-a-png-file");
    const pdf = Buffer.from("%PDF-1.7\n...");
    assert.equal(validateFileMagicBytes(png, "image/png"), true);
    assert.equal(validateFileMagicBytes(fakePng, "image/png"), false);
    assert.equal(validateFileMagicBytes(pdf, "application/pdf"), true);
  });
});
