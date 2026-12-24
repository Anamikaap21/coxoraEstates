import { env } from "../config/env.js";
import { BOOKING_STATUSES, TERMINAL_BOOKING_STATUSES } from "../constants/bookingStatus.js";
import { DOCUMENT_STATUSES } from "../constants/documentStatus.js";
import { ENQUIRY_STATUSES, SELL_REQUEST_STATUSES, SITE_VISIT_STATUSES } from "../constants/enquiryStatus.js";
import { AVAILABILITY_STATUSES, LISTING_PURPOSES, PUBLICATION_STATUSES } from "../constants/propertyStatus.js";
import { ROLES } from "../constants/roles.js";
import AuditLog from "../models/AuditLog.js";
import Booking from "../models/Booking.js";
import Category from "../models/Category.js";
import Document from "../models/Document.js";
import Enquiry from "../models/Enquiry.js";
import Property from "../models/Property.js";
import SellRequest from "../models/SellRequest.js";
import SiteVisit from "../models/SiteVisit.js";
import User from "../models/User.js";
import Wishlist from "../models/Wishlist.js";

export const getAdminDashboardData = async () => {
  const now = new Date();
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

  const [
    totalProperties,
    publishedProperties,
    availableProperties,
    propertiesForSale,
    propertiesForRent,
    soldProperties,
    rentedProperties,
    totalCustomers,
    totalBookings,
    pendingBookings,
    confirmedBookings,
    pendingDocuments,
    newEnquiries,
    upcomingSiteVisits,
    pendingSellRequests,
    monthlyBookingsRaw,
    categoryDistRaw,
    bookingStatusDistRaw,
    enquiryTrendsRaw,
    recentBookings,
    recentEnquiries,
    pendingVerificationDocs,
    upcomingVisitsList,
    recentlyAddedProperties,
    recentAuditLogs,
    hasDemoData,
  ] = await Promise.all([
    Property.countDocuments({ isDeleted: false }),
    Property.countDocuments({
      isDeleted: false,
      publicationStatus: PUBLICATION_STATUSES.PUBLISHED,
    }),
    Property.countDocuments({
      isDeleted: false,
      availabilityStatus: AVAILABILITY_STATUSES.AVAILABLE,
    }),
    Property.countDocuments({
      isDeleted: false,
      listingPurpose: LISTING_PURPOSES.SALE,
    }),
    Property.countDocuments({
      isDeleted: false,
      listingPurpose: LISTING_PURPOSES.RENT,
    }),
    Property.countDocuments({
      isDeleted: false,
      availabilityStatus: AVAILABILITY_STATUSES.SOLD,
    }),
    Property.countDocuments({
      isDeleted: false,
      availabilityStatus: AVAILABILITY_STATUSES.RENTED,
    }),
    User.countDocuments({ role: ROLES.CUSTOMER }),
    Booking.countDocuments(),
    Booking.countDocuments({
      status: {
        $in: [
          BOOKING_STATUSES.SUBMITTED,
          BOOKING_STATUSES.UNDER_REVIEW,
          BOOKING_STATUSES.DOCUMENT_VERIFICATION_PENDING,
        ],
      },
    }),
    Booking.countDocuments({ status: BOOKING_STATUSES.CONFIRMED }),
    Document.countDocuments({
      isDeleted: false,
      status: {
        $in: [DOCUMENT_STATUSES.PENDING, DOCUMENT_STATUSES.UNDER_REVIEW],
      },
    }),
    Enquiry.countDocuments({ status: ENQUIRY_STATUSES.NEW }),
    SiteVisit.countDocuments({
      preferredDate: { $gte: now },
      status: {
        $in: [
          SITE_VISIT_STATUSES.REQUESTED,
          SITE_VISIT_STATUSES.CONFIRMED,
          SITE_VISIT_STATUSES.RESCHEDULED,
        ],
      },
    }),
    SellRequest.countDocuments({
      status: {
        $in: [
          SELL_REQUEST_STATUSES.NEW,
          SELL_REQUEST_STATUSES.UNDER_REVIEW,
          SELL_REQUEST_STATUSES.DOCUMENTS_PENDING,
        ],
      },
    }),
    Booking.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
            type: "$transactionType",
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]),
    Property.aggregate([
      { $match: { isDeleted: false } },
      {
        $lookup: {
          from: "categories",
          localField: "category",
          foreignField: "_id",
          as: "cat",
        },
      },
      { $unwind: { path: "$cat", preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: { $ifNull: ["$cat.name", "Uncategorized"] },
          count: { $sum: 1 },
        },
      },
    ]),
    Booking.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    Enquiry.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]),
    Booking.find()
      .populate("property", "title propertyCode")
      .sort({ createdAt: -1 })
      .limit(5),
    Enquiry.find().sort({ createdAt: -1 }).limit(5),
    Document.find({
      isDeleted: false,
      status: { $in: [DOCUMENT_STATUSES.PENDING, DOCUMENT_STATUSES.UNDER_REVIEW] },
    })
      .populate("owner", "fullName email")
      .select("-storageKey -encryptionIv -encryptionAuthTag")
      .sort({ createdAt: -1 })
      .limit(5),
    SiteVisit.find({
      preferredDate: { $gte: now },
      status: { $ne: SITE_VISIT_STATUSES.CANCELLED },
    })
      .populate("property", "title propertyCode")
      .sort({ preferredDate: 1 })
      .limit(5),
    Property.find({ isDeleted: false })
      .populate("category", "name")
      .sort({ createdAt: -1 })
      .limit(5),
    AuditLog.find()
      .populate("actor", "fullName role")
      .sort({ createdAt: -1 })
      .limit(8),
    Property.exists({ isDemo: true, isDeleted: false }),
  ]);

  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthlyMap = new Map();
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${d.getMonth() + 1}`;
    monthlyMap.set(key, {
      month: `${monthNames[d.getMonth()]} ${String(d.getFullYear()).slice(-2)}`,
      sale: 0,
      rent: 0,
      total: 0,
    });
  }

  for (const row of monthlyBookingsRaw) {
    const key = `${row._id.year}-${row._id.month}`;
    const entry = monthlyMap.get(key);
    if (entry) {
      if (row._id.type === "sale") entry.sale += row.count;
      if (row._id.type === "rent") entry.rent += row.count;
      entry.total += row.count;
    }
  }

  const enquiryMap = new Map();
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${d.getMonth() + 1}`;
    enquiryMap.set(key, {
      month: `${monthNames[d.getMonth()]} ${String(d.getFullYear()).slice(-2)}`,
      enquiries: 0,
    });
  }
  for (const row of enquiryTrendsRaw) {
    const key = `${row._id.year}-${row._id.month}`;
    const entry = enquiryMap.get(key);
    if (entry) entry.enquiries = row.count;
  }

  return {
    stats: {
      totalProperties,
      publishedProperties,
      availableProperties,
      propertiesForSale,
      propertiesForRent,
      soldProperties,
      rentedProperties,
      totalCustomers,
      totalBookings,
      pendingBookings,
      confirmedBookings,
      pendingDocuments,
      newEnquiries,
      upcomingSiteVisits,
      pendingSellRequests,
    },
    charts: {
      monthlyBookings: Array.from(monthlyMap.values()),
      categoryDistribution: categoryDistRaw.map((c) => ({
        name: c._id,
        value: c.count,
      })),
      bookingStatusDistribution: bookingStatusDistRaw.map((s) => ({
        status: s._id.replace(/_/g, " "),
        count: s.count,
      })),
      saleVsRentalActivity: [
        { name: "For Sale", count: propertiesForSale },
        { name: "For Rent", count: propertiesForRent },
        { name: "Sold", count: soldProperties },
        { name: "Rented", count: rentedProperties },
      ],
      enquiryTrends: Array.from(enquiryMap.values()),
    },
    recent: {
      bookings: recentBookings,
      enquiries: recentEnquiries,
      pendingDocuments: pendingVerificationDocs,
      upcomingSiteVisits: upcomingVisitsList,
      recentlyAddedProperties,
      recentActivity: recentAuditLogs,
    },
    presentationMode: Boolean(env.presentationMode && hasDemoData),
  };
};

export const getCustomerDashboardData = async (customerId) => {
  const now = new Date();
  const [
    totalBookings,
    activeBookingsCount,
    pendingDocumentsCount,
    upcomingVisitsCount,
    wishlistCount,
    recentBookings,
    upcomingVisits,
    recommendedProperties,
    hasDemoData,
  ] = await Promise.all([
    Booking.countDocuments({ customer: customerId }),
    Booking.countDocuments({
      customer: customerId,
      status: { $nin: TERMINAL_BOOKING_STATUSES },
    }),
    Document.countDocuments({
      owner: customerId,
      isDeleted: false,
      status: {
        $in: [
          DOCUMENT_STATUSES.PENDING,
          DOCUMENT_STATUSES.UNDER_REVIEW,
          DOCUMENT_STATUSES.RESUBMISSION_REQUIRED,
        ],
      },
    }),
    SiteVisit.countDocuments({
      customer: customerId,
      preferredDate: { $gte: now },
      status: { $ne: SITE_VISIT_STATUSES.CANCELLED },
    }),
    Wishlist.countDocuments({ customer: customerId }),
    Booking.find({ customer: customerId })
      .populate("property", "title propertyCode slug city locality images listingPurpose price monthlyRent")
      .sort({ updatedAt: -1 })
      .limit(5),
    SiteVisit.find({
      customer: customerId,
      preferredDate: { $gte: now },
      status: { $ne: SITE_VISIT_STATUSES.CANCELLED },
    })
      .populate("property", "title propertyCode slug city")
      .sort({ preferredDate: 1 })
      .limit(5),
    Property.find({
      isDeleted: false,
      publicationStatus: PUBLICATION_STATUSES.PUBLISHED,
      availabilityStatus: AVAILABILITY_STATUSES.AVAILABLE,
    })
      .populate("category", "name slug propertyTypeGroup")
      .sort({ isFeatured: -1, createdAt: -1 })
      .limit(4),
    Property.exists({ isDemo: true, isDeleted: false }),
  ]);

  return {
    stats: {
      totalBookings,
      activeBookings: activeBookingsCount,
      pendingDocuments: pendingDocumentsCount,
      upcomingSiteVisits: upcomingVisitsCount,
      savedProperties: wishlistCount,
    },
    recentBookings,
    upcomingVisits,
    recommendedProperties,
    presentationMode: Boolean(env.presentationMode && hasDemoData),
  };
};

export const getPublicStats = async () => {
  const propBase = {
    isDeleted: false,
    publicationStatus: PUBLICATION_STATUSES.PUBLISHED,
  };
  if (env.isProduction && !env.presentationMode) {
    propBase.isDemo = { $ne: true };
  }

  const [
    publishedListings,
    availableProperties,
    categoriesCount,
    bookingRequests,
    siteVisitsScheduled,
    soldCount,
    rentedCount,
    citiesList,
    hasDemoData,
  ] = await Promise.all([
    Property.countDocuments(propBase),
    Property.countDocuments({
      ...propBase,
      availabilityStatus: AVAILABILITY_STATUSES.AVAILABLE,
    }),
    Category.countDocuments({ isActive: true }),
    Booking.countDocuments(
      env.isProduction && !env.presentationMode ? { isDemo: { $ne: true } } : {}
    ),
    SiteVisit.countDocuments(
      env.isProduction && !env.presentationMode ? { isDemo: { $ne: true } } : {}
    ),
    Property.countDocuments({
      ...propBase,
      availabilityStatus: AVAILABILITY_STATUSES.SOLD,
    }),
    Property.countDocuments({
      ...propBase,
      availabilityStatus: AVAILABILITY_STATUSES.RENTED,
    }),
    Property.distinct("city", { ...propBase, city: { $ne: "" } }),
    Property.exists({ isDemo: true, isDeleted: false }),
  ]);

  return {
    publishedListings,
    availableProperties,
    categoriesCount,
    bookingRequests,
    siteVisitsScheduled,
    completedTransactions: soldCount + rentedCount,
    citiesServed: citiesList.length,
    presentationMode: Boolean(env.presentationMode && hasDemoData),
  };
};
