import Counter from "../models/Counter.js";

const PREFIX_MAP = Object.freeze({
  property: "CX-PROP",
  booking: "CX-BK",
  enquiry: "CX-ENQ",
  sellRequest: "CX-SR",
  siteVisit: "CX-SV",
});

export const generateReadableId = async (entityKey, session = null) => {
  const prefix = PREFIX_MAP[entityKey];
  if (!prefix) {
    throw new Error(`Unknown ID prefix key: ${entityKey}`);
  }

  const counter = await Counter.findOneAndUpdate(
    { key: entityKey },
    { $inc: { seq: 1 } },
    { new: true, upsert: true, session }
  );

  const padded = String(counter.seq).padStart(6, "0");
  return `${prefix}-${padded}`;
};
