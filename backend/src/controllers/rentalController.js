import * as rentalService from "../services/rentalService.js";
import { sendSuccess } from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getAdminRentals = asyncHandler(async (req, res) => {
  const data = await rentalService.getAdminRentals(req.query);
  return sendSuccess(res, 200, data, "Rentals fetched");
});

export const releaseRental = asyncHandler(async (req, res) => {
  const rental = await rentalService.releaseRentalProperty(
    req.params.id,
    req.body,
    req.user,
    req
  );
  return sendSuccess(
    res,
    200,
    { rental },
    "Rental closed and property marked available again"
  );
});
