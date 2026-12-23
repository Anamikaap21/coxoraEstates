import Property from "../models/Property.js";
import Wishlist from "../models/Wishlist.js";
import ApiError from "../utils/ApiError.js";

export const getMyWishlist = async (customerId) => {
  const entries = await Wishlist.find({ customer: customerId })
    .populate({
      path: "property",
      populate: { path: "category", select: "name slug" },
    })
    .sort({ createdAt: -1 });

  return entries.filter((item) => item.property && !item.property.isDeleted);
};

export const toggleWishlistItem = async (customerId, propertyId) => {
  const property = await Property.findOne({ _id: propertyId, isDeleted: false });
  if (!property) throw new ApiError(404, "Property not found.");

  const existing = await Wishlist.findOne({
    customer: customerId,
    property: propertyId,
  });

  if (existing) {
    await existing.deleteOne();
    return { saved: false, propertyId };
  }

  await Wishlist.create({ customer: customerId, property: propertyId });
  return { saved: true, propertyId };
};

export const removeWishlistItem = async (customerId, propertyId) => {
  await Wishlist.findOneAndDelete({ customer: customerId, property: propertyId });
  return true;
};
