import * as documentService from "../services/documentService.js";
import { sendSuccess } from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

export const uploadDocument = asyncHandler(async (req, res) => {
  const document = await documentService.uploadCustomerDocument(
    req.file,
    req.body,
    req.user,
    req
  );
  return sendSuccess(
    res,
    201,
    { document },
    "Document encrypted and uploaded for verification"
  );
});

export const getMyDocuments = asyncHandler(async (req, res) => {
  const documents = await documentService.getMyDocuments(req.user._id);
  return sendSuccess(res, 200, { documents }, "Your documents fetched");
});

export const accessDocument = asyncHandler(async (req, res) => {
  const { buffer, mimeType, filename } =
    await documentService.accessPrivateDocument(req.params.id, req.user, req);

  res.setHeader("Content-Type", mimeType);
  res.setHeader("Content-Disposition", `inline; filename="${filename}"`);
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, private");
  res.setHeader("X-Content-Type-Options", "nosniff");
  return res.send(buffer);
});

export const resubmitDocument = asyncHandler(async (req, res) => {
  const document = await documentService.resubmitCustomerDocument(
    req.params.id,
    req.file,
    req.user,
    req
  );
  return sendSuccess(res, 200, { document }, "Document resubmitted");
});

export const getAdminDocuments = asyncHandler(async (req, res) => {
  const data = await documentService.getAdminDocuments(req.query);
  return sendSuccess(res, 200, data, "Documents queue fetched");
});

export const verifyDocument = asyncHandler(async (req, res) => {
  const document = await documentService.verifyAdminDocument(
    req.params.id,
    req.body,
    req.user,
    req
  );
  return sendSuccess(res, 200, { document }, "Document verification updated");
});

export const getRequirements = asyncHandler(async (req, res) => {
  const requirements = await documentService.getDocumentRequirements(req.query);
  return sendSuccess(res, 200, { requirements }, "Document requirements fetched");
});

export const upsertRequirement = asyncHandler(async (req, res) => {
  const requirement = await documentService.upsertDocumentRequirement(
    req.params.id,
    req.body
  );
  return sendSuccess(res, 200, { requirement }, "Document requirement saved");
});

export const deleteRequirement = asyncHandler(async (req, res) => {
  await documentService.deleteDocumentRequirement(req.params.id);
  return sendSuccess(res, 200, null, "Document requirement deleted");
});
