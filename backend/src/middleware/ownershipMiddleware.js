import ApiError from "../utils/ApiError.js";
import { ADMIN_ROLES } from "../constants/roles.js";

export const assertOwnershipOrAdmin = (resourceUserId, currentUser) => {
  if (!currentUser) {
    throw new ApiError(401, "Authentication required.");
  }
  if (ADMIN_ROLES.includes(currentUser.role)) {
    return true;
  }
  if (String(resourceUserId) !== String(currentUser._id)) {
    throw new ApiError(403, "Access denied: You do not own this resource.");
  }
  return true;
};

export const ownershipMiddleware = (loadResourceOwnerId) => {
  return async (req, _res, next) => {
    try {
      if (!req.user) {
        return next(new ApiError(401, "Authentication required."));
      }
      if (ADMIN_ROLES.includes(req.user.role)) {
        return next();
      }
      const ownerId = await loadResourceOwnerId(req);
      if (!ownerId || String(ownerId) !== String(req.user._id)) {
        return next(
          new ApiError(403, "Access denied: You do not own this resource.")
        );
      }
      next();
    } catch (error) {
      next(error);
    }
  };
};
