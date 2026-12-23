import * as bookingService from "../services/bookingService.js";
import * as paymentService from "../services/paymentService.js";
import { sendSuccess } from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

export const createBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.createBooking(
    req.body,
    req.user,
    req,
    req.files || []
  );
  return sendSuccess(
    res,
    201,
    { booking },
    "Booking request submitted with required verification documents"
  );
});

export const getMyBookings = asyncHandler(async (req, res) => {
  const data = await bookingService.getCustomerBookings(req.user._id, req.query);
  return sendSuccess(res, 200, data, "Your bookings fetched");
});

export const getMyBookingById = asyncHandler(async (req, res) => {
  const data = await bookingService.getCustomerBookingById(
    req.params.id,
    req.user._id
  );
  return sendSuccess(res, 200, data, "Booking details fetched");
});

export const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.cancelCustomerBooking(
    req.params.id,
    req.body.reason,
    req.user,
    req
  );
  return sendSuccess(res, 200, { booking }, "Booking cancelled successfully");
});

export const getAdminBookings = asyncHandler(async (req, res) => {
  const data = await bookingService.getAdminBookings(req.query);
  return sendSuccess(res, 200, data, "Admin bookings fetched");
});

export const getAdminBookingById = asyncHandler(async (req, res) => {
  const data = await bookingService.getAdminBookingById(req.params.id);
  return sendSuccess(res, 200, data, "Booking details fetched");
});

export const updateBookingStatus = asyncHandler(async (req, res) => {
  const booking = await bookingService.updateAdminBookingStatus(
    req.params.id,
    req.body,
    req.user,
    req
  );
  return sendSuccess(res, 200, { booking }, "Booking status updated");
});

export const recordPayment = asyncHandler(async (req, res) => {
  const payment = await paymentService.recordOfflinePayment(
    req.params.id,
    req.body,
    req.user,
    req
  );
  return sendSuccess(res, 201, { payment }, "Offline payment recorded");
});
