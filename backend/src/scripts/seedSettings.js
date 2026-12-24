import mongoose from "mongoose";
import connectDB from "../config/database.js";
import DocumentRequirement from "../models/DocumentRequirement.js";
import Settings from "../models/Settings.js";

const DEFAULT_DOC_REQUIREMENTS = [
  {
    transactionType: "buy",
    documentType: "identity_proof",
    label: "Government-Accepted Identity Proof",
    description: "Passport, Driving License, Voter ID, or Aadhaar (optional alternative supported).",
    acceptedAlternatives: ["Passport", "Driving License", "Voter ID", "Aadhaar"],
    isRequired: true,
    displayOrder: 1,
  },
  {
    transactionType: "buy",
    documentType: "pan_card",
    label: "PAN Card (Where Required by Law)",
    description: "Required for high-value property purchase transactions.",
    acceptedAlternatives: ["PAN Card"],
    isRequired: false,
    displayOrder: 2,
  },
  {
    transactionType: "buy",
    documentType: "address_proof",
    label: "Current Address Proof",
    description: "Utility bill, bank statement, or government address document.",
    acceptedAlternatives: ["Utility Bill", "Bank Statement", "Passport"],
    isRequired: true,
    displayOrder: 3,
  },
  {
    transactionType: "rent",
    documentType: "identity_proof",
    label: "Tenant Identity Proof",
    description: "Any legally accepted identity document (Passport, Driving License, Voter ID, or Aadhaar).",
    acceptedAlternatives: ["Passport", "Driving License", "Voter ID", "Aadhaar"],
    isRequired: true,
    displayOrder: 1,
  },
  {
    transactionType: "rent",
    documentType: "income_proof",
    label: "Employment / Income Proof",
    description: "Recent salary slips, employment letter, or ITR summary where applicable.",
    acceptedAlternatives: ["Salary Slips", "Offer Letter", "ITR"],
    isRequired: false,
    displayOrder: 2,
  },
  {
    transactionType: "sell",
    documentType: "ownership_proof",
    label: "Property Ownership Proof",
    description: "Registered Sale Deed, Conveyance Deed, or Allotment Letter.",
    acceptedAlternatives: ["Sale Deed", "Title Deed", "Allotment Letter"],
    isRequired: true,
    displayOrder: 1,
  },
  {
    transactionType: "sell",
    documentType: "property_tax_receipt",
    label: "Latest Property Tax Receipt",
    description: "Recent municipal tax receipt confirming clear ownership.",
    acceptedAlternatives: ["Municipal Tax Receipt"],
    isRequired: false,
    displayOrder: 2,
  },
];

const seedSettings = async () => {
  await connectDB();

  await Settings.findOneAndUpdate(
    { key: "global" },
    {
      $setOnInsert: {
        key: "global",
        companyName: "Coxora Estates",
        contactPhone: "+91 9528621934",
        whatsappNumber: "+91 9528621934",
      },
    },
    { upsert: true, new: true }
  );

  for (const reqDoc of DEFAULT_DOC_REQUIREMENTS) {
    await DocumentRequirement.findOneAndUpdate(
      {
        transactionType: reqDoc.transactionType,
        documentType: reqDoc.documentType,
      },
      { $setOnInsert: reqDoc },
      { upsert: true }
    );
  }

  console.log("Default company settings and document requirements seeded.");
  await mongoose.connection.close();
};

seedSettings().catch(async (err) => {
  console.error("seedSettings failed:", err.message);
  await mongoose.connection.close().catch(() => {});
  process.exit(1);
});
