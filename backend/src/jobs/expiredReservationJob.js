import { BOOKING_STATUSES } from "../constants/bookingStatus.js";
import { AVAILABILITY_STATUSES } from "../constants/propertyStatus.js";
import Booking from "../models/Booking.js";
import Property from "../models/Property.js";
import Settings from "../models/Settings.js";
import logger from "../utils/logger.js";

export const runExpiredReservationJob = async () => {
  try {
    const settings = await Settings.findOne({ key: "global" });
    const expiryHours = settings?.propertySettings?.reservationExpiryHours || 72;
    const cutoff = new Date(Date.now() - expiryHours * 60 * 60 * 1000);

    const staleBookings = await Booking.find({
      status: BOOKING_STATUSES.CONFIRMED,
      isConfirmedReservation: true,
      updatedAt: { $lt: cutoff },
    }).limit(20);

    for (const booking of staleBookings) {
      booking.status = BOOKING_STATUSES.ON_HOLD;
      booking.isConfirmedReservation = false;
      booking.adminNotes = `${booking.adminNotes ? `${booking.adminNotes} | ` : ""}Reservation hold expired automatically after ${expiryHours}h.`;
      await booking.save();

      await Property.findOneAndUpdate(
        {
          _id: booking.property,
          availabilityStatus: AVAILABILITY_STATUSES.RESERVED,
        },
        { availabilityStatus: AVAILABILITY_STATUSES.AVAILABLE }
      );
    }
  } catch (err) {
    logger.error("Expired reservation job failed", { message: err.message });
  }
};
