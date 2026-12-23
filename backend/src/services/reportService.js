import { ROLES } from "../constants/roles.js";
import Booking from "../models/Booking.js";
import Document from "../models/Document.js";
import Enquiry from "../models/Enquiry.js";
import PaymentRecord from "../models/PaymentRecord.js";
import Property from "../models/Property.js";
import Rental from "../models/Rental.js";
import SiteVisit from "../models/SiteVisit.js";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";

const buildDateRangeFilter = (query) => {
  if (!query.startDate && !query.endDate) return null;
  const range = {};
  if (query.startDate) range.$gte = new Date(query.startDate);
  if (query.endDate) {
    const end = new Date(query.endDate);
    end.setHours(23, 59, 59, 999);
    range.$lte = end;
  }
  return range;
};

export const generateReportData = async (type, query = {}) => {
  const dateRange = buildDateRangeFilter(query);

  switch (type) {
    case "properties": {
      const filter = { isDeleted: false };
      if (dateRange) filter.createdAt = dateRange;
      if (query.status) filter.availabilityStatus = query.status;
      if (query.category) filter.category = query.category;
      if (query.transactionType) filter.listingPurpose = query.transactionType;

      const rows = await Property.find(filter)
        .populate("category", "name")
        .sort({ createdAt: -1 })
        .limit(500);

      return rows.map((p) => ({
        code: p.propertyCode,
        title: p.title,
        category: p.category?.name || "",
        purpose: p.listingPurpose,
        city: p.city,
        locality: p.locality,
        priceOrRent: p.listingPurpose === "rent" ? p.monthlyRent : p.price,
        publicationStatus: p.publicationStatus,
        availabilityStatus: p.availabilityStatus,
        createdAt: p.createdAt.toISOString(),
      }));
    }

    case "bookings":
    case "sales": {
      const filter = {};
      if (type === "sales") filter.transactionType = "sale";
      if (query.transactionType) filter.transactionType = query.transactionType;
      if (query.status) filter.status = query.status;
      if (dateRange) filter.createdAt = dateRange;

      const rows = await Booking.find(filter)
        .populate("property", "propertyCode title city")
        .sort({ createdAt: -1 })
        .limit(500);

      return rows.map((b) => ({
        bookingCode: b.bookingCode,
        customerName: b.customerInfo?.fullName || "",
        customerEmail: b.customerInfo?.email || "",
        propertyCode: b.property?.propertyCode || "",
        propertyTitle: b.property?.title || "",
        transactionType: b.transactionType,
        quotedAmount: b.quotedAmount,
        status: b.status,
        createdAt: b.createdAt.toISOString(),
      }));
    }

    case "rentals": {
      const filter = {};
      if (query.status) filter.status = query.status;
      if (dateRange) filter.createdAt = dateRange;

      const rows = await Rental.find(filter)
        .populate("property", "propertyCode title city")
        .populate("tenant", "fullName email")
        .sort({ createdAt: -1 })
        .limit(500);

      return rows.map((r) => ({
        propertyCode: r.property?.propertyCode || "",
        propertyTitle: r.property?.title || "",
        tenantName: r.tenant?.fullName || "",
        monthlyRent: r.monthlyRent,
        securityDeposit: r.securityDeposit,
        leaseStartDate: r.leaseStartDate?.toISOString().slice(0, 10) || "",
        leaseEndDate: r.leaseEndDate?.toISOString().slice(0, 10) || "",
        status: r.status,
      }));
    }

    case "customers": {
      const filter = { role: ROLES.CUSTOMER };
      if (dateRange) filter.createdAt = dateRange;
      if (query.status === "active") filter.isActive = true;
      if (query.status === "inactive") filter.isActive = false;

      const rows = await User.find(filter).sort({ createdAt: -1 }).limit(500);
      return rows.map((u) => ({
        fullName: u.fullName,
        email: u.email,
        mobile: u.mobile,
        city: u.city,
        isEmailVerified: u.isEmailVerified,
        isActive: u.isActive,
        createdAt: u.createdAt.toISOString(),
      }));
    }

    case "enquiries": {
      const filter = {};
      if (query.status) filter.status = query.status;
      if (dateRange) filter.createdAt = dateRange;

      const rows = await Enquiry.find(filter)
        .populate("property", "propertyCode title")
        .sort({ createdAt: -1 })
        .limit(500);

      return rows.map((e) => ({
        enquiryCode: e.enquiryCode,
        fullName: e.fullName,
        email: e.email,
        mobile: e.mobile,
        enquiryType: e.enquiryType,
        preferredLocation: e.preferredLocation,
        status: e.status,
        createdAt: e.createdAt.toISOString(),
      }));
    }

    case "documents": {
      // Strictly excludes sensitive file URLs, storage keys, or raw identity numbers
      const filter = { isDeleted: false };
      if (query.status) filter.status = query.status;
      if (dateRange) filter.createdAt = dateRange;

      const rows = await Document.find(filter)
        .populate("owner", "fullName email")
        .sort({ createdAt: -1 })
        .limit(500);

      return rows.map((d) => ({
        documentId: String(d._id),
        customerName: d.owner?.fullName || "",
        documentType: d.documentType,
        title: d.title,
        status: d.status,
        verificationMethod: d.verificationMethod,
        verifiedAt: d.verifiedAt ? d.verifiedAt.toISOString() : "",
        createdAt: d.createdAt.toISOString(),
      }));
    }

    case "site_visits": {
      const filter = {};
      if (query.status) filter.status = query.status;
      if (dateRange) filter.preferredDate = dateRange;

      const rows = await SiteVisit.find(filter)
        .populate("property", "propertyCode title")
        .sort({ preferredDate: -1 })
        .limit(500);

      return rows.map((v) => ({
        visitCode: v.visitCode,
        visitorName: v.visitorName,
        visitorEmail: v.visitorEmail,
        propertyCode: v.property?.propertyCode || "",
        propertyTitle: v.property?.title || "",
        preferredDate: v.preferredDate?.toISOString().slice(0, 10) || "",
        preferredTime: v.preferredTime,
        status: v.status,
      }));
    }

    case "payments": {
      const filter = {};
      if (query.status) filter.paymentStatus = query.status;
      if (dateRange) filter.paymentDate = dateRange;

      const rows = await PaymentRecord.find(filter)
        .populate("booking", "bookingCode")
        .populate("property", "propertyCode title")
        .sort({ paymentDate: -1 })
        .limit(500);

      return rows.map((p) => ({
        bookingCode: p.booking?.bookingCode || "",
        propertyCode: p.property?.propertyCode || "",
        amount: p.amount,
        paymentDate: p.paymentDate?.toISOString().slice(0, 10) || "",
        paymentMethod: p.paymentMethod,
        paymentReference: p.paymentReference,
        paymentStatus: p.paymentStatus,
      }));
    }

    default:
      throw new ApiError(400, `Unsupported report type: ${type}`);
  }
};

export const convertRowsToCsv = (rows) => {
  if (!rows || rows.length === 0) {
    return "";
  }
  const headers = Object.keys(rows[0]);
  const escapeCell = (val) => {
    const str = String(val ?? "").replace(/"/g, '""');
    // Prevent CSV formula injection
    const safeStr = /^[=+\-@]/.test(str) ? `'${str}` : str;
    return `"${safeStr}"`;
  };
  const lines = [
    headers.join(","),
    ...rows.map((row) => headers.map((h) => escapeCell(row[h])).join(",")),
  ];
  return lines.join("\n");
};
