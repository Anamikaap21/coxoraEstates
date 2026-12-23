import Booking from "../models/Booking.js";
import PaymentRecord from "../models/PaymentRecord.js";
import ApiError from "../utils/ApiError.js";
import { logAudit } from "./auditService.js";

export const recordOfflinePayment = async (bookingId, payload, admin, req) => {
  const booking = await Booking.findById(bookingId);
  if (!booking) throw new ApiError(404, "Booking not found.");

  const parsedDate = new Date(payload.paymentDate);
  if (Number.isNaN(parsedDate.getTime())) {
    throw new ApiError(400, "Please provide a valid payment date.", {
      paymentDate: "Please provide a valid payment date.",
    });
  }

  if (!Number.isFinite(payload.amount) || payload.amount <= 0) {
    throw new ApiError(400, "Payment amount must be greater than zero.", {
      amount: "Payment amount must be greater than zero.",
    });
  }

  const duplicateRef = await PaymentRecord.findOne({
    booking: booking._id,
    paymentReference: payload.paymentReference,
    paymentStatus: { $nin: ["cancelled", "refunded"] },
  });
  if (duplicateRef) {
    throw new ApiError(
      409,
      "A payment record with this reference number already exists for this booking.",
      {
        paymentReference:
          "This payment reference has already been recorded for this booking.",
      }
    );
  }

  const record = await PaymentRecord.create({
    booking: booking._id,
    customer: booking.customer,
    property: booking.property,
    amount: payload.amount,
    paymentDate: parsedDate,
    paymentMethod: payload.paymentMethod,
    paymentReference: payload.paymentReference,
    paymentStatus: payload.paymentStatus,
    remarks: payload.remarks || "",
    recordedBy: admin._id,
  });

  await logAudit({
    actor: admin._id,
    actorRole: admin.role,
    action: "OFFLINE_PAYMENT_RECORDED",
    resourceType: "PaymentRecord",
    resourceId: record._id,
    details: {
      bookingId: booking._id,
      amount: payload.amount,
      paymentMethod: payload.paymentMethod,
      paymentStatus: payload.paymentStatus,
    },
    req,
  });

  return record;
};

export const getBookingPayments = async (bookingId) => {
  return PaymentRecord.find({ booking: bookingId })
    .populate("recordedBy", "fullName")
    .sort({ paymentDate: -1 });
};
