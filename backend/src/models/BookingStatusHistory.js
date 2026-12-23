import mongoose from "mongoose";
import { BOOKING_STATUSES } from "../constants/bookingStatus.js";

const bookingStatusHistorySchema = new mongoose.Schema(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: true,
      index: true,
    },
    fromStatus: {
      type: String,
      enum: [...Object.values(BOOKING_STATUSES), null],
      default: null,
    },
    toStatus: {
      type: String,
      enum: Object.values(BOOKING_STATUSES),
      required: true,
    },
    remarks: {
      type: String,
      trim: true,
      default: "",
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    changedByRole: {
      type: String,
      default: "customer",
    },
    isDemo: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
    collection: "bookingstatushistories",
  }
);

const BookingStatusHistory = mongoose.model(
  "BookingStatusHistory",
  bookingStatusHistorySchema
);

export default BookingStatusHistory;
