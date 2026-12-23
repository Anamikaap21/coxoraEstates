import { AVAILABILITY_STATUSES } from "../constants/propertyStatus.js";
import Property from "../models/Property.js";
import Rental from "../models/Rental.js";
import ApiError from "../utils/ApiError.js";
import { buildPaginationMeta, getPaginationParams } from "../utils/pagination.js";
import { logAudit } from "./auditService.js";

export const getAdminRentals = async (query) => {
  const { page, limit, skip } = getPaginationParams(query);
  const filter = {};
  if (query.status) filter.status = query.status;

  const [items, total] = await Promise.all([
    Rental.find(filter)
      .populate("property", "title propertyCode slug city locality availabilityStatus")
      .populate("tenant", "fullName email mobile")
      .populate("booking", "bookingCode")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Rental.countDocuments(filter),
  ]);

  return {
    items,
    pagination: buildPaginationMeta({ total, page, limit }),
  };
};

export const releaseRentalProperty = async (rentalId, payload, admin, req) => {
  const rental = await Rental.findById(rentalId);
  if (!rental) throw new ApiError(404, "Rental record not found.");

  if (rental.status !== "active") {
    throw new ApiError(400, "This rental agreement is already closed.");
  }

  rental.status = payload.status === "terminated" ? "terminated" : "completed";
  rental.notes = payload.notes || rental.notes;
  rental.releasedBy = admin._id;
  rental.releasedAt = new Date();
  await rental.save();

  await Property.findByIdAndUpdate(rental.property, {
    availabilityStatus: AVAILABILITY_STATUSES.AVAILABLE,
    updatedBy: admin._id,
  });

  await logAudit({
    actor: admin._id,
    actorRole: admin.role,
    action: "RENTAL_PROPERTY_RELEASED",
    resourceType: "Rental",
    resourceId: rental._id,
    details: { propertyId: rental.property, status: rental.status },
    req,
  });

  return rental;
};
