import * as wishlistService from "../services/wishlistService.js";
import { sendSuccess } from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getMyWishlist = asyncHandler(async (req, res) => {
  const items = await wishlistService.getMyWishlist(req.user._id);
  return sendSuccess(res, 200, { items }, "Wishlist fetched");
});

export const toggleWishlist = asyncHandler(async (req, res) => {
  const result = await wishlistService.toggleWishlistItem(
    req.user._id,
    req.params.propertyId
  );
  return sendSuccess(
    res,
    200,
    result,
    result.saved ? "Added to wishlist" : "Removed from wishlist"
  );
});

export const removeFromWishlist = asyncHandler(async (req, res) => {
  await wishlistService.removeWishlistItem(req.user._id, req.params.propertyId);
  return sendSuccess(res, 200, null, "Removed from wishlist");
});
