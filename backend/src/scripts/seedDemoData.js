import bcrypt from "bcryptjs";
import crypto from "crypto";
import fs from "fs/promises";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";
import connectDB from "../config/database.js";
import { env } from "../config/env.js";
import { ROLES } from "../constants/roles.js";
import AuditLog from "../models/AuditLog.js";
import Banner from "../models/Banner.js";
import Booking from "../models/Booking.js";
import BookingStatusHistory from "../models/BookingStatusHistory.js";
import Category from "../models/Category.js";
import Document from "../models/Document.js";
import Enquiry from "../models/Enquiry.js";
import Notification from "../models/Notification.js";
import PaymentRecord from "../models/PaymentRecord.js";
import Property from "../models/Property.js";
import Rental from "../models/Rental.js";
import SellRequest from "../models/SellRequest.js";
import SiteVisit from "../models/SiteVisit.js";
import Testimonial from "../models/Testimonial.js";
import User from "../models/User.js";
import Wishlist from "../models/Wishlist.js";
import { encryptAndSavePrivateDocument } from "../services/storage/privateStorageService.js";
import { generateReadableId } from "../utils/generateId.js";
import slugify from "../utils/slugify.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SAMPLE_DOC_PATH = path.resolve(
  __dirname,
  "../../../frontend/public/images/placeholders/sample-document-demo.png"
);

const daysAgo = (days) => new Date(Date.now() - days * 24 * 60 * 60 * 1000);
const daysFromNow = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);

const CATEGORY_SEED = [
  {
    name: "Apartments",
    slug: "apartments",
    description: "Luxury high-rise and boutique residential apartments.",
    propertyTypeGroup: "residential",
    displayOrder: 1,
    imageUrl: "/images/categories/cat-apartments.webp",
  },
  {
    name: "Flats",
    slug: "flats",
    description: "Thoughtfully planned modern residential flats.",
    propertyTypeGroup: "residential",
    displayOrder: 2,
    imageUrl: "/images/categories/cat-flats.webp",
  },
  {
    name: "Builder Floors",
    slug: "builder-floors",
    description: "Low-rise independent luxury floors with private access.",
    propertyTypeGroup: "residential",
    displayOrder: 3,
    imageUrl: "/images/categories/cat-builder-floors.webp",
  },
  {
    name: "Villas",
    slug: "villas",
    description: "Private gated villas with landscaped grounds.",
    propertyTypeGroup: "residential",
    displayOrder: 4,
    imageUrl: "/images/categories/cat-villas.webp",
  },
  {
    name: "Independent Houses",
    slug: "independent-houses",
    description: "Freehold independent residences crafted for privacy.",
    propertyTypeGroup: "residential",
    displayOrder: 5,
    imageUrl: "/images/categories/cat-independent-houses.webp",
  },
  {
    name: "Plots and Land",
    slug: "plots-and-land",
    description: "Verified residential plots and investment land parcels.",
    propertyTypeGroup: "plot",
    displayOrder: 6,
    imageUrl: "/images/categories/cat-plots-land.webp",
  },
  {
    name: "Commercial Properties",
    slug: "commercial-properties",
    description: "Grade-A office suites, retail showrooms, and commercial spaces.",
    propertyTypeGroup: "commercial",
    displayOrder: 7,
    imageUrl: "/images/categories/cat-commercial.webp",
  },
];

const IMAGES_BY_GROUP = {
  apartments: [
    "/images/categories/cat-apartments.webp",
    "/images/properties/highrise-tower-dusk.webp",
    "/images/interiors/luxury-living-room.webp",
    "/images/interiors/modern-kitchen-dining.webp",
    "/images/interiors/master-bedroom-suite.webp",
    "/images/properties/skyline-balcony-terrace.webp",
  ],
  flats: [
    "/images/categories/cat-flats.webp",
    "/images/properties/midrise-residences.webp",
    "/images/interiors/furnished-living-suite.webp",
    "/images/interiors/modern-kitchen-dining.webp",
    "/images/interiors/master-bedroom-suite.webp",
  ],
  "builder-floors": [
    "/images/categories/cat-builder-floors.webp",
    "/images/properties/builder-floor-exterior.webp",
    "/images/interiors/luxury-living-room.webp",
    "/images/interiors/dining-lounge-interior.webp",
    "/images/interiors/luxury-bathroom-spa.webp",
  ],
  villas: [
    "/images/categories/cat-villas.webp",
    "/images/properties/villa-pool-courtyard.webp",
    "/images/interiors/penthouse-lounge.webp",
    "/images/interiors/luxury-living-room.webp",
    "/images/interiors/modern-kitchen-dining.webp",
    "/images/properties/clubhouse-pool-deck.webp",
  ],
  "independent-houses": [
    "/images/categories/cat-independent-houses.webp",
    "/images/properties/independent-house-lawn.webp",
    "/images/interiors/dining-lounge-interior.webp",
    "/images/interiors/master-bedroom-suite.webp",
    "/images/architecture/community-gardens.webp",
  ],
  "plots-and-land": [
    "/images/categories/cat-plots-land.webp",
    "/images/properties/plotted-avenue-aerial.webp",
    "/images/properties/green-estate-parcel.webp",
    "/images/properties/gated-entry-boulevard.webp",
  ],
  "commercial-properties": [
    "/images/categories/cat-commercial.webp",
    "/images/properties/commercial-glass-tower.webp",
    "/images/properties/commercial-retail-plaza.webp",
    "/images/interiors/commercial-executive-suite.webp",
    "/images/architecture/modern-tower-atrium.webp",
  ],
};

const DEMO_PROPERTIES = [
  // 20 SALE PROPERTIES
  {
    key: "demo-prop-01",
    title: "The Grand Aurelia Sky Residence",
    cat: "apartments",
    purpose: "sale",
    price: 28500000,
    city: "Noida",
    state: "Uttar Pradesh",
    locality: "Sector 150",
    sector: "Sector 150",
    address: "Tower A, Sector 150 Express Green Belt, Noida",
    carpet: 2450,
    builtUp: 2980,
    beds: 4,
    baths: 4,
    balconies: 3,
    floor: 18,
    totalFloors: 28,
    furnishing: "semi_furnished",
    construction: "ready_to_move",
    availability: "available",
    featured: true,
    premium: true,
    daysOld: 140,
  },
  {
    key: "demo-prop-02",
    title: "Golden Crest Residences — Penthouse Wing",
    cat: "apartments",
    purpose: "sale",
    price: 44000000,
    city: "Gurugram",
    state: "Haryana",
    locality: "Golf Course Extension",
    sector: "Sector 65",
    address: "Crest Boulevard, Sector 65, Gurugram",
    carpet: 3600,
    builtUp: 4300,
    beds: 4,
    baths: 5,
    balconies: 4,
    floor: 24,
    totalFloors: 26,
    furnishing: "fully_furnished",
    construction: "ready_to_move",
    availability: "available",
    featured: true,
    premium: true,
    daysOld: 125,
  },
  {
    key: "demo-prop-03",
    title: "The Ivory Heights Courtyard Suite",
    cat: "apartments",
    purpose: "sale",
    price: 16500000,
    city: "Noida",
    state: "Uttar Pradesh",
    locality: "Sector 128",
    sector: "Sector 128",
    address: "Ivory Enclave, Sector 128, Noida",
    carpet: 1850,
    builtUp: 2240,
    beds: 3,
    baths: 3,
    balconies: 2,
    floor: 11,
    totalFloors: 22,
    furnishing: "semi_furnished",
    construction: "ready_to_move",
    availability: "reserved",
    featured: true,
    premium: false,
    daysOld: 115,
  },
  {
    key: "demo-prop-04",
    title: "Emerald Skyline Panoramic 3 BHK",
    cat: "flats",
    purpose: "sale",
    price: 11800000,
    city: "Noida",
    state: "Uttar Pradesh",
    locality: "Sector 75",
    sector: "Sector 75",
    address: "Emerald Avenue, Sector 75, Noida",
    carpet: 1520,
    builtUp: 1840,
    beds: 3,
    baths: 3,
    balconies: 2,
    floor: 9,
    totalFloors: 19,
    furnishing: "semi_furnished",
    construction: "ready_to_move",
    availability: "available",
    featured: false,
    premium: false,
    daysOld: 105,
  },
  {
    key: "demo-prop-05",
    title: "Oakwood Residency Sunlit Flat",
    cat: "flats",
    purpose: "sale",
    price: 7800000,
    city: "Greater Noida",
    state: "Uttar Pradesh",
    locality: "Greater Noida West",
    sector: "Techzone IV",
    address: "Oakwood Gardens, Greater Noida West",
    carpet: 1180,
    builtUp: 1450,
    beds: 3,
    baths: 2,
    balconies: 2,
    floor: 6,
    totalFloors: 16,
    furnishing: "unfurnished",
    construction: "ready_to_move",
    availability: "available",
    featured: false,
    premium: false,
    daysOld: 95,
  },
  {
    key: "demo-prop-06",
    title: "Palm Grove Residences 2 BHK Terrace Flat",
    cat: "flats",
    purpose: "sale",
    price: 6200000,
    city: "Noida",
    state: "Uttar Pradesh",
    locality: "Sector 137",
    sector: "Sector 137",
    address: "Palm Grove Complex, Sector 137, Noida",
    carpet: 980,
    builtUp: 1210,
    beds: 2,
    baths: 2,
    balconies: 2,
    floor: 4,
    totalFloors: 14,
    furnishing: "semi_furnished",
    construction: "ready_to_move",
    availability: "sold",
    featured: false,
    premium: false,
    daysOld: 150,
  },
  {
    key: "demo-prop-07",
    title: "The Royal Avenue Designer Builder Floor",
    cat: "builder-floors",
    purpose: "sale",
    price: 24500000,
    city: "Delhi",
    state: "Delhi",
    locality: "Greater Kailash II",
    sector: "Block E",
    address: "E-Block Lane, Greater Kailash II, New Delhi",
    carpet: 2300,
    builtUp: 2700,
    beds: 4,
    baths: 4,
    balconies: 2,
    floor: 2,
    totalFloors: 4,
    furnishing: "fully_furnished",
    construction: "new_launch",
    availability: "available",
    featured: true,
    premium: true,
    daysOld: 88,
  },
  {
    key: "demo-prop-08",
    title: "The Golden Courtyard Boutique Floor",
    cat: "builder-floors",
    purpose: "sale",
    price: 14800000,
    city: "Gurugram",
    state: "Haryana",
    locality: "DLF Phase IV",
    sector: "Phase IV",
    address: "Courtyard Lane, DLF Phase IV, Gurugram",
    carpet: 1950,
    builtUp: 2250,
    beds: 3,
    baths: 3,
    balconies: 2,
    floor: 1,
    totalFloors: 4,
    furnishing: "semi_furnished",
    construction: "ready_to_move",
    availability: "available",
    featured: false,
    premium: false,
    daysOld: 78,
  },
  {
    key: "demo-prop-09",
    title: "Crystal Gardens Stilt-Parking Floor",
    cat: "builder-floors",
    purpose: "sale",
    price: 9200000,
    city: "Noida",
    state: "Uttar Pradesh",
    locality: "Sector 62",
    sector: "Sector 62",
    address: "Crystal Enclave, Sector 62, Noida",
    carpet: 1580,
    builtUp: 1820,
    beds: 3,
    baths: 3,
    balconies: 2,
    floor: 3,
    totalFloors: 4,
    furnishing: "unfurnished",
    construction: "ready_to_move",
    availability: "under_process",
    featured: false,
    premium: false,
    daysOld: 70,
  },
  {
    key: "demo-prop-10",
    title: "Serenity Villas — Private Pool Estate",
    cat: "villas",
    purpose: "sale",
    price: 68000000,
    city: "Gurugram",
    state: "Haryana",
    locality: "Sohna Road Enclave",
    sector: "Sector 48",
    address: "Villa 08, Serenity Estates, Gurugram",
    carpet: 4900,
    builtUp: 5800,
    beds: 5,
    baths: 6,
    balconies: 4,
    floor: 0,
    totalFloors: 3,
    furnishing: "fully_furnished",
    construction: "ready_to_move",
    availability: "available",
    featured: true,
    premium: true,
    daysOld: 62,
  },
  {
    key: "demo-prop-11",
    title: "The Platinum Estate Signature Villa",
    cat: "villas",
    purpose: "sale",
    price: 42500000,
    city: "Noida",
    state: "Uttar Pradesh",
    locality: "Sector 150",
    sector: "Sector 150",
    address: "Villa 14, Platinum Grove, Sector 150, Noida",
    carpet: 3750,
    builtUp: 4400,
    beds: 4,
    baths: 5,
    balconies: 3,
    floor: 0,
    totalFloors: 2,
    furnishing: "semi_furnished",
    construction: "ready_to_move",
    availability: "available",
    featured: true,
    premium: true,
    daysOld: 54,
  },
  {
    key: "demo-prop-12",
    title: "The Imperial Villa Pavilion",
    cat: "villas",
    purpose: "sale",
    price: 34000000,
    city: "Greater Noida",
    state: "Uttar Pradesh",
    locality: "Jaypee Greens Belt",
    sector: "Omega II",
    address: "Pavilion Drive, Greater Noida",
    carpet: 3200,
    builtUp: 3900,
    beds: 4,
    baths: 4,
    balconies: 3,
    floor: 0,
    totalFloors: 2,
    furnishing: "semi_furnished",
    construction: "ready_to_move",
    availability: "sold",
    featured: false,
    premium: false,
    daysOld: 165,
  },
  {
    key: "demo-prop-13",
    title: "The Urban Crown Corner Residence",
    cat: "independent-houses",
    purpose: "sale",
    price: 31500000,
    city: "Delhi",
    state: "Delhi",
    locality: "Panchsheel Enclave",
    sector: "South Delhi",
    address: "Crown Boulevard, Panchsheel Enclave, New Delhi",
    carpet: 2650,
    builtUp: 3200,
    beds: 4,
    baths: 4,
    balconies: 3,
    floor: 0,
    totalFloors: 3,
    furnishing: "semi_furnished",
    construction: "resale",
    availability: "available",
    featured: false,
    premium: false,
    daysOld: 46,
  },
  {
    key: "demo-prop-14",
    title: "Banyan Courtyard Independent House",
    cat: "independent-houses",
    purpose: "sale",
    price: 19500000,
    city: "Noida",
    state: "Uttar Pradesh",
    locality: "Sector 128",
    sector: "Sector 128",
    address: "Banyan Lane, Sector 128, Noida",
    carpet: 2200,
    builtUp: 2700,
    beds: 4,
    baths: 4,
    balconies: 2,
    floor: 0,
    totalFloors: 2,
    furnishing: "unfurnished",
    construction: "ready_to_move",
    availability: "available",
    featured: false,
    premium: false,
    daysOld: 38,
  },
  {
    key: "demo-prop-15",
    title: "Horizon Greens Park-Facing Plot",
    cat: "plots-and-land",
    purpose: "sale",
    price: 13500000,
    city: "Yamuna Expressway",
    state: "Uttar Pradesh",
    locality: "Sector 22D",
    sector: "Sector 22D",
    address: "Plot P-24, Horizon Greens, Yamuna Expressway",
    carpet: 450,
    builtUp: 450,
    areaUnit: "sq.yd",
    beds: null,
    baths: null,
    balconies: null,
    floor: null,
    totalFloors: null,
    furnishing: "unfurnished",
    construction: "ready_to_move",
    availability: "available",
    featured: false,
    premium: false,
    daysOld: 32,
  },
  {
    key: "demo-prop-16",
    title: "Aurelia Greens Corner Residential Plot",
    cat: "plots-and-land",
    purpose: "sale",
    price: 18500000,
    city: "Greater Noida",
    state: "Uttar Pradesh",
    locality: "Alpha I",
    sector: "Alpha I",
    address: "Corner Plot C-11, Alpha I, Greater Noida",
    carpet: 360,
    builtUp: 360,
    areaUnit: "sq.yd",
    beds: null,
    baths: null,
    balconies: null,
    floor: null,
    totalFloors: null,
    furnishing: "unfurnished",
    construction: "ready_to_move",
    availability: "available",
    featured: false,
    premium: false,
    daysOld: 27,
  },
  {
    key: "demo-prop-17",
    title: "Yamuna Meadows Freehold Land Parcel",
    cat: "plots-and-land",
    purpose: "sale",
    price: 5800000,
    city: "Yamuna Expressway",
    state: "Uttar Pradesh",
    locality: "Sector 18",
    sector: "Sector 18",
    address: "Plot M-42, Sector 18, Yamuna Expressway",
    carpet: 250,
    builtUp: 250,
    areaUnit: "sq.yd",
    beds: null,
    baths: null,
    balconies: null,
    floor: null,
    totalFloors: null,
    furnishing: "unfurnished",
    construction: "ready_to_move",
    availability: "reserved",
    featured: false,
    premium: false,
    daysOld: 22,
  },
  {
    key: "demo-prop-18",
    title: "Elite Business Square — Grade-A Office Floor",
    cat: "commercial-properties",
    purpose: "sale",
    price: 39000000,
    city: "Noida",
    state: "Uttar Pradesh",
    locality: "Sector 62",
    sector: "Sector 62",
    address: "Level 7, Elite Business Square, Sector 62, Noida",
    carpet: 3400,
    builtUp: 4100,
    beds: null,
    baths: null,
    balconies: null,
    floor: 7,
    totalFloors: 14,
    furnishing: "fully_furnished",
    construction: "ready_to_move",
    availability: "available",
    featured: true,
    premium: true,
    daysOld: 18,
  },
  {
    key: "demo-prop-19",
    title: "The Signature Towers High-Street Retail Suite",
    cat: "commercial-properties",
    purpose: "sale",
    price: 21500000,
    city: "Gurugram",
    state: "Haryana",
    locality: "Cyber Hub Corridor",
    sector: "DLF Phase II",
    address: "Ground Promenade, Signature Towers, Gurugram",
    carpet: 1650,
    builtUp: 1950,
    beds: null,
    baths: null,
    balconies: null,
    floor: 0,
    totalFloors: 12,
    furnishing: "semi_furnished",
    construction: "ready_to_move",
    availability: "available",
    featured: false,
    premium: false,
    daysOld: 14,
  },
  {
    key: "demo-prop-20",
    title: "The Imperial Penthouse Duplex",
    cat: "apartments",
    purpose: "sale",
    price: 49500000,
    city: "Delhi",
    state: "Delhi",
    locality: "Vasant Vihar",
    sector: "Vasant Vihar",
    address: "Penthouse 2, Imperial Terrace, New Delhi",
    carpet: 3900,
    builtUp: 4650,
    beds: 5,
    baths: 5,
    balconies: 4,
    floor: 12,
    totalFloors: 12,
    furnishing: "fully_furnished",
    construction: "ready_to_move",
    availability: "available",
    featured: true,
    premium: true,
    daysOld: 9,
  },

  // 10 RENT PROPERTIES
  {
    key: "demo-prop-21",
    title: "The Grand Aurelia Furnished Sky Residence",
    cat: "apartments",
    purpose: "rent",
    rent: 85000,
    deposit: 170000,
    city: "Noida",
    state: "Uttar Pradesh",
    locality: "Sector 150",
    sector: "Sector 150",
    address: "Tower B-1402, Grand Aurelia, Sector 150, Noida",
    carpet: 2150,
    builtUp: 2550,
    beds: 3,
    baths: 3,
    balconies: 3,
    floor: 14,
    totalFloors: 26,
    furnishing: "fully_furnished",
    construction: "ready_to_move",
    availability: "available",
    featured: true,
    premium: false,
    daysOld: 130,
  },
  {
    key: "demo-prop-22",
    title: "Golden Crest Luxury Suite for Lease",
    cat: "apartments",
    purpose: "rent",
    rent: 115000,
    deposit: 230000,
    city: "Gurugram",
    state: "Haryana",
    locality: "Golf Course Road",
    sector: "Sector 54",
    address: "Crest Tower 3, Sector 54, Gurugram",
    carpet: 2600,
    builtUp: 3100,
    beds: 4,
    baths: 4,
    balconies: 3,
    floor: 16,
    totalFloors: 24,
    furnishing: "fully_furnished",
    construction: "ready_to_move",
    availability: "rented",
    featured: false,
    premium: false,
    daysOld: 110,
  },
  {
    key: "demo-prop-23",
    title: "Emerald Skyline Executive 2 BHK Flat",
    cat: "flats",
    purpose: "rent",
    rent: 36000,
    deposit: 72000,
    city: "Noida",
    state: "Uttar Pradesh",
    locality: "Sector 75",
    sector: "Sector 75",
    address: "Skyline Block C, Sector 75, Noida",
    carpet: 1150,
    builtUp: 1380,
    beds: 2,
    baths: 2,
    balconies: 2,
    floor: 8,
    totalFloors: 18,
    furnishing: "fully_furnished",
    construction: "ready_to_move",
    availability: "available",
    featured: false,
    premium: false,
    daysOld: 82,
  },
  {
    key: "demo-prop-24",
    title: "Palm Grove Modern 3 BHK Rental Flat",
    cat: "flats",
    purpose: "rent",
    rent: 42000,
    deposit: 84000,
    city: "Noida",
    state: "Uttar Pradesh",
    locality: "Sector 137",
    sector: "Sector 137",
    address: "Palm Grove Tower 5, Sector 137, Noida",
    carpet: 1480,
    builtUp: 1750,
    beds: 3,
    baths: 3,
    balconies: 2,
    floor: 10,
    totalFloors: 20,
    furnishing: "semi_furnished",
    construction: "ready_to_move",
    availability: "available",
    featured: false,
    premium: false,
    daysOld: 68,
  },
  {
    key: "demo-prop-25",
    title: "Oakwood Residency Studio & 1 BHK Residence",
    cat: "flats",
    purpose: "rent",
    rent: 21000,
    deposit: 42000,
    city: "Greater Noida",
    state: "Uttar Pradesh",
    locality: "Greater Noida West",
    sector: "Techzone IV",
    address: "Oakwood East Wing, Greater Noida West",
    carpet: 740,
    builtUp: 900,
    beds: 1,
    baths: 1,
    balconies: 1,
    floor: 5,
    totalFloors: 14,
    furnishing: "fully_furnished",
    construction: "ready_to_move",
    availability: "rented",
    featured: false,
    premium: false,
    daysOld: 98,
  },
  {
    key: "demo-prop-26",
    title: "The Royal Avenue Independent Rental Floor",
    cat: "builder-floors",
    purpose: "rent",
    rent: 75000,
    deposit: 150000,
    city: "Delhi",
    state: "Delhi",
    locality: "Defence Colony",
    sector: "Block C",
    address: "C-Block, Defence Colony, New Delhi",
    carpet: 1950,
    builtUp: 2250,
    beds: 3,
    baths: 3,
    balconies: 2,
    floor: 2,
    totalFloors: 4,
    furnishing: "semi_furnished",
    construction: "ready_to_move",
    availability: "available",
    featured: true,
    premium: false,
    daysOld: 50,
  },
  {
    key: "demo-prop-27",
    title: "Serenity Gated Villa for Corporate Lease",
    cat: "villas",
    purpose: "rent",
    rent: 118000,
    deposit: 350000,
    city: "Gurugram",
    state: "Haryana",
    locality: "Sohna Road Enclave",
    sector: "Sector 49",
    address: "Villa 21, Serenity Enclave, Gurugram",
    carpet: 3600,
    builtUp: 4200,
    beds: 4,
    baths: 5,
    balconies: 3,
    floor: 0,
    totalFloors: 2,
    furnishing: "fully_furnished",
    construction: "ready_to_move",
    availability: "available",
    featured: false,
    premium: true,
    daysOld: 36,
  },
  {
    key: "demo-prop-28",
    title: "The Urban Crown Garden Residence",
    cat: "independent-houses",
    purpose: "rent",
    rent: 64000,
    deposit: 128000,
    city: "Noida",
    state: "Uttar Pradesh",
    locality: "Sector 128",
    sector: "Sector 128",
    address: "Crown Lane 4, Sector 128, Noida",
    carpet: 2100,
    builtUp: 2500,
    beds: 3,
    baths: 3,
    balconies: 2,
    floor: 0,
    totalFloors: 2,
    furnishing: "semi_furnished",
    construction: "ready_to_move",
    availability: "under_process",
    featured: false,
    premium: false,
    daysOld: 29,
  },
  {
    key: "demo-prop-29",
    title: "Elite Business Square Plug-and-Play Office",
    cat: "commercial-properties",
    purpose: "rent",
    rent: 95000,
    deposit: 285000,
    city: "Noida",
    state: "Uttar Pradesh",
    locality: "Sector 62",
    sector: "Sector 62",
    address: "Suite 405, Elite Business Square, Sector 62, Noida",
    carpet: 2100,
    builtUp: 2550,
    beds: null,
    baths: null,
    balconies: null,
    floor: 4,
    totalFloors: 14,
    furnishing: "fully_furnished",
    construction: "ready_to_move",
    availability: "available",
    featured: false,
    premium: false,
    daysOld: 21,
  },
  {
    key: "demo-prop-30",
    title: "The Signature Towers Boutique Studio Office",
    cat: "commercial-properties",
    purpose: "rent",
    rent: 55000,
    deposit: 165000,
    city: "Gurugram",
    state: "Haryana",
    locality: "Udyog Vihar Phase III",
    sector: "Phase III",
    address: "Floor 3, Signature Towers, Gurugram",
    carpet: 1350,
    builtUp: 1600,
    beds: null,
    baths: null,
    balconies: null,
    floor: 3,
    totalFloors: 10,
    furnishing: "fully_furnished",
    construction: "ready_to_move",
    availability: "available",
    featured: false,
    premium: false,
    daysOld: 11,
  },
];

const DEMO_CUSTOMER_NAMES = [
  "Aarav Malhotra",
  "Ananya Deshmukh",
  "Vikramaditya Kapoor",
  "Meera Krishnan",
  "Siddharth Verma",
  "Nandini Kulkarni",
  "Kabir Singhania",
  "Ishita Chatterjee",
  "Raghavendra Iyer",
  "Tanvi Bhatia",
  "Devansh Joshi",
  "Sanya Oberoi",
  "Pranav Mehta",
  "Aditi Saxena",
  "Karanveer Gill",
];

const AMENITIES_POOL = [
  "24x7 Security",
  "Clubhouse",
  "Swimming Pool",
  "Gymnasium",
  "Landscaped Gardens",
  "Power Backup",
  "Covered Parking",
  "CCTV Surveillance",
  "High-Speed Elevators",
  "Modular Kitchen",
  "Jogging Track",
  "Smart Home Features",
];

async function run() {
  const explicitlyAllowed =
    process.argv.includes("--allow-demo-seed") &&
    process.env.ALLOW_DEMO_SEED === "true";
  if (!explicitlyAllowed) {
    console.error(
      "Disabled: Old demo data seeding is permanently blocked to protect live listings. Pass --allow-demo-seed with ALLOW_DEMO_SEED=true only in a disposable sandbox."
    );
    process.exit(1);
  }
  if (env.isProduction && !env.presentationMode) {
    console.error(
      "Refusing to seed demo data in production without PRESENTATION_MODE=true."
    );
    process.exit(1);
  }

  await connectDB();

  // Preserve existing super_admin/admin for audit/payment references
  let actorAdmin = await User.findOne({
    role: { $in: [ROLES.SUPER_ADMIN, ROLES.ADMIN] },
    isActive: true,
  });

  if (!actorAdmin) {
    console.warn(
      "Warning: No existing admin found. Demo records requiring an admin reference will link to a synthetic placeholder admin only if needed; run npm run seed:admin to create your primary super_admin."
    );
  }

  // 1. Reuse existing categories (create defaults only if missing, update empty category images)
  const categoryMap = new Map();
  for (const catDef of CATEGORY_SEED) {
    let cat = await Category.findOne({ slug: catDef.slug });
    if (!cat) {
      cat = await Category.create({
        name: catDef.name,
        slug: catDef.slug,
        description: catDef.description,
        propertyTypeGroup: catDef.propertyTypeGroup,
        displayOrder: catDef.displayOrder,
        isActive: true,
        image: { url: catDef.imageUrl, publicId: "", provider: "local" },
      });
    } else if (!cat.image?.url) {
      cat.image = { url: catDef.imageUrl, publicId: "", provider: "local" };
      await cat.save();
    }
    categoryMap.set(catDef.slug, cat);
  }

  // 2. Seed 15 Demo Customers (using DEMO_CUSTOMER_* env vars for #1)
  const demoCustomers = [];
  const demoPrimaryEmail = (
    env.demoCustomer.email || "demo.customer@example.com"
  ).toLowerCase();
  const rawDemoPassword =
    env.demoCustomer.password ||
    `DemoOnly#${crypto.randomBytes(8).toString("hex")}!`;
  const primaryHash = await bcrypt.hash(rawDemoPassword, 10);
  const genericHash = await bcrypt.hash(
    `Synthetic#${crypto.randomBytes(12).toString("hex")}!`,
    10
  );

  for (let i = 0; i < 15; i += 1) {
    const demoKey = `demo-cust-${String(i + 1).padStart(2, "0")}`;
    const isPrimary = i === 0;
    const email = isPrimary
      ? demoPrimaryEmail
      : `demo.client${i + 1}@example.com`;
    const fullName = isPrimary
      ? env.demoCustomer.name || DEMO_CUSTOMER_NAMES[0]
      : DEMO_CUSTOMER_NAMES[i];

    let customer = await User.findOne({
      $or: [{ demoKey }, { email }],
    });

    if (!customer) {
      customer = await User.create({
        fullName,
        email,
        mobile: `+91-9000000${String(i + 10).padStart(3, "0")}`,
        passwordHash: isPrimary ? primaryHash : genericHash,
        role: ROLES.CUSTOMER,
        isEmailVerified: true,
        emailVerifiedAt: daysAgo(150 - i * 5),
        isActive: true,
        address: `${10 + i} Sovereign Avenue, Sector ${50 + i}`,
        city: i % 2 === 0 ? "Noida" : "Gurugram",
        state: i % 2 === 0 ? "Uttar Pradesh" : "Haryana",
        pinCode: i % 2 === 0 ? "201301" : "122002",
        occupation: i % 3 === 0 ? "Business Executive" : "Architect",
        consentAccepted: true,
        consentAcceptedAt: daysAgo(150 - i * 5),
        createdAt: daysAgo(160 - i * 8),
        isDemo: true,
        demoKey,
      });
    } else if (isPrimary && env.demoCustomer.password) {
      customer.passwordHash = primaryHash;
      customer.isDemo = true;
      customer.demoKey = demoKey;
      await customer.save();
    }

    demoCustomers.push(customer);
  }

  // 3. Seed 30 Demo Properties (20 sale + 10 rent)
  const demoProperties = [];
  for (const item of DEMO_PROPERTIES) {
    let prop = await Property.findOne({ demoKey: item.key });
    const category = categoryMap.get(item.cat);
    const imgPool = IMAGES_BY_GROUP[item.cat] || IMAGES_BY_GROUP.apartments;
    const images = imgPool.map((url, idx) => ({
      url,
      publicId: "",
      provider: "local",
      isCover: idx === 0,
      order: idx,
      caption: idx === 0 ? "Exterior Overview (Illustrative)" : "Interior / Community Showcase (Illustrative)",
    }));

    if (!prop) {
      const propertyCode = await generateReadableId("property");
      const baseSlug = slugify(item.title);
      const existingSlug = await Property.exists({ slug: baseSlug });
      const slug = existingSlug ? `${baseSlug}-${propertyCode.toLowerCase()}` : baseSlug;

      const createdAt = daysAgo(item.daysOld);
      prop = await Property.create({
        propertyCode,
        title: item.title,
        slug,
        category: category._id,
        listingPurpose: item.purpose,
        shortDescription: `Curated ${category.name.toLowerCase()} offering in ${item.locality}, ${item.city} presented by Coxora Estates.`,
        description: `${item.title} presents refined architectural proportions in ${item.locality}, ${item.city}. Designed with generous natural light, curated amenities, and direct Coxora Estates transaction oversight for complete peace of mind. (Note: Demo listing for platform presentation; imagery is illustrative.)`,
        builderName: "Coxora Showcase Development (Demo)",
        projectName: item.title.split("—")[0].trim(),
        price: item.purpose === "sale" ? item.price : 0,
        monthlyRent: item.purpose === "rent" ? item.rent : 0,
        securityDeposit: item.purpose === "rent" ? item.deposit : 0,
        maintenanceCharges: item.cat === "plots-and-land" ? 0 : 6500,
        isNegotiable: item.daysOld % 2 === 0,
        city: item.city,
        state: item.state,
        locality: item.locality,
        sector: item.sector,
        fullAddress: item.address,
        pinCode: item.city === "Gurugram" ? "122018" : "201310",
        carpetArea: item.carpet,
        builtUpArea: item.builtUp,
        areaUnit: item.areaUnit || "sq.ft",
        bedrooms: item.beds,
        bathrooms: item.baths,
        balconies: item.balconies,
        floorNumber: item.floor,
        totalFloors: item.totalFloors,
        furnishingStatus: item.furnishing,
        propertyFacing: "North-East",
        parkingAvailability: item.cat === "plots-and-land" ? "Open Plot" : "2 Covered Bays",
        propertyAge: item.construction === "new_launch" ? "New" : "2 Years",
        constructionStatus: item.construction,
        leaseDuration: item.purpose === "rent" ? "11 Months / Renewable" : "",
        rentalRules:
          item.purpose === "rent"
            ? "Standard residential/corporate lease guidelines apply."
            : "",
        amenities:
          item.cat === "plots-and-land"
            ? ["24x7 Security", "Landscaped Gardens", "CCTV Surveillance", "Jogging Track"]
            : AMENITIES_POOL.slice(0, 8),
        reraNumber: "",
        images,
        isFeatured: item.featured,
        isPremiumProject: item.premium,
        publicationStatus: "published",
        availabilityStatus: item.availability,
        createdAt,
        updatedAt: createdAt,
        createdBy: actorAdmin?._id || null,
        isDemo: true,
        demoKey: item.key,
      });
    }
    demoProperties.push(prop);
  }

  // 4. Seed 20 Demo Bookings across last 6 months (aligned cleanly with property availability!)
  const reservedProps = demoProperties.filter((p) => p.availabilityStatus === "reserved");
  const soldProps = demoProperties.filter((p) => p.availabilityStatus === "sold");
  const rentedProps = demoProperties.filter((p) => p.availabilityStatus === "rented");
  const availableProps = demoProperties.filter((p) => p.availabilityStatus === "available");

  const bookingSpecs = [
    // Confirmed reservations (1-to-1 with reserved properties)
    ...reservedProps.map((p, idx) => ({
      prop: p,
      cust: demoCustomers[(idx + 1) % demoCustomers.length],
      status: "confirmed",
      isConfirmed: true,
      isActive: true,
      days: 14 + idx * 9,
    })),
    // Completed sale bookings (1-to-1 with sold properties)
    ...soldProps.map((p, idx) => ({
      prop: p,
      cust: demoCustomers[(idx + 3) % demoCustomers.length],
      status: "completed",
      isConfirmed: false,
      isActive: false,
      days: 110 + idx * 18,
    })),
    // Completed rental bookings (1-to-1 with rented properties)
    ...rentedProps.map((p, idx) => ({
      prop: p,
      cust: demoCustomers[(idx + 5) % demoCustomers.length],
      status: "completed",
      isConfirmed: false,
      isActive: false,
      days: 75 + idx * 15,
    })),
  ];

  // Fill up to 20 bookings with submitted/under_review/documents_verified/site_visit_scheduled/cancelled requests on available properties
  const openStatuses = [
    "submitted",
    "under_review",
    "document_verification_pending",
    "documents_verified",
    "site_visit_scheduled",
    "agreement_pending",
    "payment_pending",
    "on_hold",
    "cancelled",
    "rejected",
  ];
  let idxCursor = 0;
  while (bookingSpecs.length < 20) {
    const p = availableProps[idxCursor % availableProps.length];
    const c = demoCustomers[idxCursor % demoCustomers.length];
    const status = openStatuses[idxCursor % openStatuses.length];
    const isTerminal = ["cancelled", "rejected", "completed"].includes(status);

    // Avoid duplicate active booking for same (property, customer)
    const alreadyExists = bookingSpecs.some(
      (b) =>
        String(b.prop._id) === String(p._id) &&
        String(b.cust._id) === String(c._id) &&
        b.isActive
    );
    if (!alreadyExists || isTerminal) {
      bookingSpecs.push({
        prop: p,
        cust: c,
        status,
        isConfirmed: false,
        isActive: !isTerminal,
        days: 5 + idxCursor * 11,
      });
    }
    idxCursor += 1;
  }

  const demoBookings = [];
  for (let i = 0; i < bookingSpecs.length; i += 1) {
    const spec = bookingSpecs[i];
    const demoKey = `demo-bk-${String(i + 1).padStart(2, "0")}`;
    let booking = await Booking.findOne({ demoKey });
    if (!booking) {
      const bookingCode = await generateReadableId("booking");
      const createdAt = daysAgo(spec.days);
      booking = await Booking.create({
        bookingCode,
        customer: spec.cust._id,
        property: spec.prop._id,
        transactionType: spec.prop.listingPurpose,
        status: spec.status,
        isActiveRequest: spec.isActive,
        isConfirmedReservation: spec.isConfirmed,
        customerInfo: {
          fullName: spec.cust.fullName,
          email: spec.cust.email,
          mobile: spec.cust.mobile,
          residentialAddress: spec.cust.address,
          occupation: spec.cust.occupation,
        },
        preferredVisitDate: daysFromNow((i % 7) + 2),
        requirements: "Demo booking request for platform walkthrough.",
        message: "Interested in proceeding with verification.",
        consentAccepted: true,
        consentAcceptedAt: createdAt,
        quotedAmount:
          spec.prop.listingPurpose === "rent"
            ? spec.prop.monthlyRent
            : spec.prop.price,
        adminNotes: "Synthetic demo booking record.",
        createdAt,
        updatedAt: createdAt,
        isDemo: true,
        demoKey,
      });

      const actorId = actorAdmin?._id || spec.cust._id;
      await BookingStatusHistory.create({
        booking: booking._id,
        fromStatus: null,
        toStatus: "submitted",
        remarks: "Booking request submitted (Demo).",
        changedBy: spec.cust._id,
        changedByRole: "customer",
        createdAt,
        isDemo: true,
      });

      if (spec.status !== "submitted") {
        await BookingStatusHistory.create({
          booking: booking._id,
          fromStatus: "submitted",
          toStatus: spec.status,
          remarks: `Demo milestone set to ${spec.status.replace(/_/g, " ")}.`,
          changedBy: actorId,
          changedByRole: actorAdmin ? actorAdmin.role : "admin",
          createdAt: new Date(createdAt.getTime() + 86400000),
          isDemo: true,
        });
      }
    }
    demoBookings.push(booking);
  }

  // 5. Seed 6 Demo Rental Records (from rented + active lease demos)
  const rentalCandidateBookings = demoBookings.filter(
    (b) => b.transactionType === "rent" && b.status === "completed"
  );
  // Also link remaining up to 6 using non-conflicting rental properties if fewer than 6
  const usedRentalBookingIds = new Set();
  for (let i = 0; i < 6; i += 1) {
    const demoKey = `demo-rental-${String(i + 1).padStart(2, "0")}`;
    const exists = await Rental.findOne({ demoKey });
    if (exists) continue;

    const bk =
      rentalCandidateBookings[i] ||
      demoBookings.find(
        (b) => !usedRentalBookingIds.has(String(b._id)) && b.transactionType === "rent"
      ) ||
      demoBookings.find((b) => !usedRentalBookingIds.has(String(b._id)));

    if (!bk) break;
    usedRentalBookingIds.add(String(bk._id));
    const prop = demoProperties.find((p) => String(p._id) === String(bk.property));
    const isHistorical = i >= 2;
    await Rental.create({
      property: bk.property,
      booking: bk._id,
      tenant: bk.customer,
      monthlyRent: prop?.monthlyRent || 55000,
      securityDeposit: prop?.securityDeposit || 110000,
      maintenanceCharges: 4500,
      leaseStartDate: daysAgo(120 - i * 15),
      leaseEndDate: isHistorical ? daysAgo(10) : daysFromNow(240 + i * 20),
      agreementReference: `DEMO-LEASE-${100 + i}`,
      status: isHistorical ? "completed" : "active",
      notes: "Synthetic demo rental agreement.",
      isDemo: true,
      demoKey,
    });
  }

  // 6. Seed 20 Demo Encrypted Verification Documents (watermarked SAMPLE DOCUMENT)
  const sampleBuf = await fs.readFile(SAMPLE_DOC_PATH);
  const docTypes = [
    "identity_proof",
    "address_proof",
    "income_proof",
    "ownership_proof",
    "pan_card",
  ];
  const docStatuses = [
    "pending",
    "under_review",
    "verified",
    "resubmission_required",
    "rejected",
  ];

  for (let i = 0; i < 20; i += 1) {
    const demoKey = `demo-doc-${String(i + 1).padStart(2, "0")}`;
    const exists = await Document.findOne({ demoKey });
    if (exists) continue;

    const customer = demoCustomers[i % demoCustomers.length];
    const booking = demoBookings[i % demoBookings.length];
    const docStatus = docStatuses[i % docStatuses.length];
    const docType = docTypes[i % docTypes.length];
    const stored = await encryptAndSavePrivateDocument(sampleBuf, "png");

    await Document.create({
      owner: customer._id,
      booking: booking._id,
      documentType: docType,
      title: `Demo ${docType.replace(/_/g, " ")} #${i + 1}`,
      maskedIdentifier: `****${String(1000 + i)}`,
      storageProvider: stored.storageProvider,
      storageKey: stored.storageKey,
      encryptionIv: stored.encryptionIv,
      encryptionAuthTag: stored.encryptionAuthTag,
      fileHash: stored.fileHash,
      mimeType: "image/png",
      fileSize: sampleBuf.length,
      originalExtension: "png",
      scanStatus: "clean",
      status: docStatus,
      verificationMethod: "manual_admin_review",
      verifiedBy: ["verified", "rejected"].includes(docStatus)
        ? actorAdmin?._id || null
        : null,
      verifiedAt: ["verified", "rejected"].includes(docStatus)
        ? daysAgo(i + 1)
        : null,
      rejectionReason:
        docStatus === "rejected" || docStatus === "resubmission_required"
          ? "Sample demonstration feedback: please upload a clearer scan."
          : "",
      adminRemarks: "Synthetic demo document watermarked SAMPLE DOCUMENT — DEMO ONLY.",
      retentionUntil: daysFromNow(365),
      history: [
        {
          status: docStatus,
          remarks: "Synthetic demo document created.",
          changedBy: customer._id,
          changedAt: daysAgo(i + 2),
        },
      ],
      createdAt: daysAgo(i * 4 + 2),
      isDemo: true,
      demoKey,
    });
  }

  // 7. Seed 10 Demo Offline Payment Records
  const paymentMethods = ["bank_transfer", "neft_rtgs", "cheque", "demand_draft", "upi"];
  for (let i = 0; i < 10; i += 1) {
    const demoKey = `demo-pay-${String(i + 1).padStart(2, "0")}`;
    const exists = await PaymentRecord.findOne({ demoKey });
    if (exists) continue;
    const bk = demoBookings[i % demoBookings.length];
    await PaymentRecord.create({
      booking: bk._id,
      customer: bk.customer,
      property: bk.property,
      amount: (i + 1) * 250000,
      paymentDate: daysAgo(i * 8 + 3),
      paymentMethod: paymentMethods[i % paymentMethods.length],
      paymentReference: `DEMO-UTR-${202600 + i}`,
      paymentStatus: i % 4 === 0 ? "pending" : "verified",
      remarks: "Synthetic offline payment record for demo presentation.",
      recordedBy: actorAdmin?._id || bk.customer,
      createdAt: daysAgo(i * 8 + 3),
      isDemo: true,
      demoKey,
    });
  }

  // 8. Seed 25 Demo Enquiries across past 6 months
  const enqTypes = [
    "buy_property",
    "sell_property",
    "rent_property",
    "property_specific",
    "general",
  ];
  const enqStatuses = [
    "new",
    "contacted",
    "follow_up_required",
    "interested",
    "converted",
    "closed",
  ];
  for (let i = 0; i < 25; i += 1) {
    const demoKey = `demo-enq-${String(i + 1).padStart(2, "0")}`;
    const exists = await Enquiry.findOne({ demoKey });
    if (exists) continue;

    const enquiryCode = await generateReadableId("enquiry");
    const createdAt = daysAgo((i * 7) % 170);
    const prop = demoProperties[i % demoProperties.length];
    const status = enqStatuses[i % enqStatuses.length];

    await Enquiry.create({
      enquiryCode,
      fullName: DEMO_CUSTOMER_NAMES[i % DEMO_CUSTOMER_NAMES.length],
      email: `demo.enquiry${i + 1}@example.com`,
      mobile: `+91-9000010${String(i + 10).padStart(3, "0")}`,
      enquiryType: enqTypes[i % enqTypes.length],
      preferredLocation: prop.locality,
      budgetRange: prop.listingPurpose === "rent" ? "₹40k - ₹90k /mo" : "₹1.5 Cr - ₹3.5 Cr",
      property: prop._id,
      message: `Demo enquiry regarding ${prop.title} in ${prop.locality}, ${prop.city}.`,
      consentAccepted: true,
      status,
      nextFollowUpDate: status === "follow_up_required" ? daysFromNow(3) : null,
      followUps:
        status !== "new" && actorAdmin
          ? [
              {
                note: "Initial consultation completed (demo note).",
                statusAtTime: status,
                addedBy: actorAdmin._id,
                addedAt: new Date(createdAt.getTime() + 3600000),
              },
            ]
          : [],
      createdAt,
      updatedAt: createdAt,
      isDemo: true,
      demoKey,
    });
  }

  // 9. Seed 10 Demo Site Visits
  const visitSlots = [
    "10:00 AM - 11:00 AM",
    "11:30 AM - 12:30 PM",
    "02:00 PM - 03:00 PM",
    "04:00 PM - 05:00 PM",
  ];
  const visitStatuses = ["requested", "confirmed", "rescheduled", "completed", "confirmed"];
  for (let i = 0; i < 10; i += 1) {
    const demoKey = `demo-sv-${String(i + 1).padStart(2, "0")}`;
    const exists = await SiteVisit.findOne({ demoKey });
    if (exists) continue;
    const visitCode = await generateReadableId("siteVisit");
    const cust = demoCustomers[i % demoCustomers.length];
    const prop = demoProperties[(i * 2) % demoProperties.length];
    const status = visitStatuses[i % visitStatuses.length];
    const preferredDate = status === "completed" ? daysAgo(i + 4) : daysFromNow(i + 2);

    await SiteVisit.create({
      visitCode,
      customer: cust._id,
      property: prop._id,
      visitorName: cust.fullName,
      visitorEmail: cust.email,
      visitorMobile: cust.mobile,
      preferredDate,
      preferredTime: visitSlots[i % visitSlots.length],
      message: "Requesting private guided walkthrough.",
      status,
      adminRemarks: "Demo visit schedule entry.",
      updatedBy: actorAdmin?._id || null,
      createdAt: daysAgo(i * 5 + 1),
      isDemo: true,
      demoKey,
    });
  }

  // 10. Seed 8 Demo Selling Requests
  const srStatuses = [
    "new",
    "under_review",
    "documents_pending",
    "inspection_scheduled",
    "approved",
    "rejected",
    "under_review",
    "new",
  ];
  for (let i = 0; i < 8; i += 1) {
    const demoKey = `demo-sr-${String(i + 1).padStart(2, "0")}`;
    const exists = await SellRequest.findOne({ demoKey });
    if (exists) continue;
    const sellRequestCode = await generateReadableId("sellRequest");
    const cust = demoCustomers[i % demoCustomers.length];
    const catSlug = CATEGORY_SEED[i % CATEGORY_SEED.length].slug;
    const cat = categoryMap.get(catSlug);
    const imgUrl = IMAGES_BY_GROUP[catSlug][0];

    await SellRequest.create({
      sellRequestCode,
      customer: cust._id,
      ownerName: cust.fullName,
      email: cust.email,
      mobile: cust.mobile,
      propertyTitle: `Owner Residence Showcase #${i + 1} — Sector ${120 + i}`,
      category: cat._id,
      listingPurpose: "sale",
      fullAddress: `Plot ${20 + i}, Sector ${120 + i}, Noida`,
      city: i % 2 === 0 ? "Noida" : "Gurugram",
      state: i % 2 === 0 ? "Uttar Pradesh" : "Haryana",
      locality: `Sector ${120 + i}`,
      propertyArea: 2100 + i * 250,
      areaUnit: "sq.ft",
      expectedPrice: 14500000 + i * 2500000,
      description:
        "Synthetic owner selling request submitted for demonstration of the Coxora Estates seller verification and conversion workflow.",
      ownershipDetails: "Synthetic freehold title holder demonstration record.",
      images: [{ url: imgUrl, publicId: "", provider: "local" }],
      message: "Available for inspection this week.",
      consentAccepted: true,
      status: srStatuses[i],
      inspectionDate: srStatuses[i] === "inspection_scheduled" ? daysFromNow(4) : null,
      adminRemarks: "Demo selling request review.",
      createdAt: daysAgo(i * 10 + 3),
      isDemo: true,
      demoKey,
    });
  }

  // 11. Seed 5 Homepage Banners
  const bannerDefs = [
    {
      key: "demo-banner-01",
      title: "Exceptional Properties. Extraordinary Living.",
      subtitle:
        "Discover a world of premium homes, exclusive residences, and exceptional real estate opportunities with Coxora Estates.",
      imageUrl: "/images/hero/hero-luxury-villa.webp",
      order: 1,
    },
    {
      key: "demo-banner-02",
      title: "Architectural Residences Crafted for Legacy",
      subtitle:
        "Direct portfolio management with verified documentation and personalized site visits.",
      imageUrl: "/images/hero/hero-skyline-apartments.webp",
      order: 2,
    },
    {
      key: "demo-banner-03",
      title: "Skyline Penthouses & Signature Terraces",
      subtitle:
        "Curated elevated residences across Gurugram, Noida, and South Delhi.",
      imageUrl: "/images/hero/hero-penthouse-terrace.webp",
      order: 3,
    },
    {
      key: "demo-banner-04",
      title: "Private Gated Villas & Plotted Estates",
      subtitle:
        "Expansive land and villa residences evaluated directly by our in-house team.",
      imageUrl: "/images/hero/hero-architectural-residence.webp",
      order: 4,
    },
    {
      key: "demo-banner-05",
      title: "Landscaped Communities & Commercial Flagships",
      subtitle:
        "Transparent buying, selling, and leasing with zero broker commissions.",
      imageUrl: "/images/hero/hero-landscaped-community.webp",
      order: 5,
    },
  ];
  for (const b of bannerDefs) {
    const exists = await Banner.findOne({ demoKey: b.key });
    if (!exists) {
      await Banner.create({
        title: b.title,
        subtitle: b.subtitle,
        ctaLabel: "Explore Properties",
        ctaLink: "/properties",
        image: { url: b.imageUrl, publicId: "", provider: "local" },
        displayOrder: b.order,
        isActive: true,
        isDemo: true,
        demoKey: b.key,
      });
    }
  }

  // 12. Seed 8 Sample Testimonials (explicitly marked as demonstration content)
  const sampleQuotes = [
    "Touring properties directly with the Coxora Estates team felt effortless and transparent from the first site visit to document review.",
    "Having every document verification milestone visible inside the customer portal removed all uncertainty during our home purchase.",
    "The zero-broker model meant we spoke directly with decision-makers who knew every architectural specification.",
    "Submitting our property to sell and tracking inspection feedback online was seamless and professional.",
    "Coxora Estates helped our firm lease a Grade-A commercial suite in Sector 62 with clear lease terms.",
    "The site visit scheduling and concierge communication made shortlisting villas in Gurugram genuinely enjoyable.",
    "Transparent pricing, high-resolution property dossiers, and secure document handling set this platform apart.",
    "Finding a furnished residence on Golf Course Road was straightforward with accurate floor and deposit details.",
  ];
  for (let i = 0; i < 8; i += 1) {
    const demoKey = `demo-testi-${String(i + 1).padStart(2, "0")}`;
    const exists = await Testimonial.findOne({ demoKey });
    if (!exists) {
      await Testimonial.create({
        clientName: DEMO_CUSTOMER_NAMES[i],
        clientTitle: "Sample Client Testimonial (Demo)",
        location: i % 2 === 0 ? "Noida" : "Gurugram",
        transactionType: i % 3 === 0 ? "rent" : "buy",
        quote: sampleQuotes[i],
        rating: 5,
        isPublished: true,
        displayOrder: i + 1,
        isDemo: true,
        demoKey,
      });
    }
  }

  // 13. Seed Wishlist & Notifications for Primary Demo Customer
  const primaryCustomer = demoCustomers[0];
  for (let i = 0; i < 3; i += 1) {
    const prop = demoProperties[i];
    await Wishlist.findOneAndUpdate(
      { customer: primaryCustomer._id, property: prop._id },
      { $setOnInsert: { customer: primaryCustomer._id, property: prop._id, isDemo: true } },
      { upsert: true }
    );
  }

  const demoNotifications = [
    {
      key: "demo-notif-01",
      title: "Welcome to Coxora Estates Presentation Portal",
      message: "Explore your bookings, encrypted document vault, and site visits.",
      type: "system",
      link: "/account",
    },
    {
      key: "demo-notif-02",
      title: "Site Visit Request Scheduled",
      message: "Your upcoming walkthrough is confirmed in your schedule.",
      type: "site_visit",
      link: "/account/site-visits",
    },
  ];
  for (const n of demoNotifications) {
    const exists = await Notification.findOne({ demoKey: n.key });
    if (!exists) {
      await Notification.create({
        user: primaryCustomer._id,
        title: n.title,
        message: n.message,
        type: n.type,
        link: n.link,
        isRead: false,
        isDemo: true,
        demoKey: n.key,
      });
    }
  }

  // 14. Seed Demo Audit Logs for Recent Activity Timeline
  if (actorAdmin) {
    const existingDemoAudit = await AuditLog.countDocuments({ isDemo: true });
    if (existingDemoAudit === 0) {
      await AuditLog.insertMany([
        {
          actor: actorAdmin._id,
          actorRole: actorAdmin.role,
          action: "DEMO_PORTFOLIO_PUBLISHED",
          resourceType: "Property",
          details: { count: 30 },
          createdAt: daysAgo(2),
          isDemo: true,
        },
        {
          actor: actorAdmin._id,
          actorRole: actorAdmin.role,
          action: "BOOKING_STATUS_UPDATED",
          resourceType: "Booking",
          details: { status: "confirmed" },
          createdAt: daysAgo(1),
          isDemo: true,
        },
        {
          actor: actorAdmin._id,
          actorRole: actorAdmin.role,
          action: "DOCUMENT_REVIEWED",
          resourceType: "Document",
          details: { status: "verified" },
          createdAt: daysAgo(0),
          isDemo: true,
        },
      ]);
    }
  }

  console.log("Demo data seeded successfully (idempotent):");
  console.log(`- Database: ${mongoose.connection.name}`);
  console.log(`- Demo Properties: ${await Property.countDocuments({ isDemo: true })}`);
  console.log(`- Demo Customers: ${await User.countDocuments({ isDemo: true })}`);
  console.log(`- Demo Bookings: ${await Booking.countDocuments({ isDemo: true })}`);
  console.log(`- Demo Enquiries: ${await Enquiry.countDocuments({ isDemo: true })}`);
  console.log(`- Demo Site Visits: ${await SiteVisit.countDocuments({ isDemo: true })}`);
  console.log(`- Demo Sell Requests: ${await SellRequest.countDocuments({ isDemo: true })}`);
  console.log(`- Demo Rentals: ${await Rental.countDocuments({ isDemo: true })}`);
  console.log(`- Demo Documents: ${await Document.countDocuments({ isDemo: true })}`);
  console.log(`- Demo Payment Records: ${await PaymentRecord.countDocuments({ isDemo: true })}`);
  console.log(`- Demo Banners: ${await Banner.countDocuments({ isDemo: true })}`);
  console.log(`- Demo Testimonials: ${await Testimonial.countDocuments({ isDemo: true })}`);
  console.log(`- Demo Customer Email: ${demoPrimaryEmail}`);
  if (!env.demoCustomer.password) {
    console.log(
      "  Note: DEMO_CUSTOMER_PASSWORD was not set in backend/.env, so a random password was generated. Set DEMO_CUSTOMER_EMAIL and DEMO_CUSTOMER_PASSWORD in backend/.env and re-run npm run seed:demo to set a deterministic demo login password."
    );
  }

  await mongoose.connection.close();
}

run().catch(async (err) => {
  console.error("seedDemoData failed:", err);
  await mongoose.connection.close().catch(() => {});
  process.exit(1);
});
