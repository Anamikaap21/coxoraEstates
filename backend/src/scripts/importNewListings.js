import crypto from "crypto";
import fs from "fs/promises";
import mongoose from "mongoose";
import path from "path";
import sharp from "sharp";
import { fileURLToPath } from "url";
import connectDB from "../config/database.js";
import { ensureStorageDirectories, STORAGE_PATHS } from "../config/storage.js";
import { PUBLICATION_STATUSES, AVAILABILITY_STATUSES, LISTING_PURPOSES } from "../constants/propertyStatus.js";
import { ROLES } from "../constants/roles.js";
import Category from "../models/Category.js";
import Property from "../models/Property.js";
import User from "../models/User.js";
import { generateReadableId } from "../utils/generateId.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_UPLOAD_DIR =
  "C:/Users/aman5/.gemini/antigravity/brain/3716488a-5172-42cf-90ae-467af4c43bc8/.user_uploaded";

const SOURCE_IMAGES = {
  exterior_main: "media_1798111674651_3ebcbd92.jpg",
  setA_living: "media_1798111621822_e9e70551.jpg",
  setA_bedroom: "media_1798111633749_915e4eae.jpg",
  setA_kitchen: "media_1798111644481_d0d22dc1.jpg",
  setA_bathroom: "media_1798111651866_883b2fc2.jpg",
  setA_balcony: "media_1798111665450_9443011a.jpg",
  setB_living_entrance: "media_1798111684394_4f9fc015.jpg",
  setB_living_tv: "media_1798111695296_ea3163c7.jpg",
  setB_bedroom: "media_1798111704362_451fc401.jpg",
  setB_kitchen: "media_1798111718886_4df306d4.jpg",
  setB_bathroom: "media_1798111727905_7ed274ab.jpg",
  setB_balcony: "media_1798111735840_b22ff9d4.jpg",
};

const BROCHURE_TECH_SPECS = [
  {
    key: "structure",
    title: "Structure",
    items: [
      "Earthquake-resistant RCC frame structure (as stated in brochure; not independently certified here).",
      "Exterior finish with long-lasting paint.",
    ],
    note: "",
  },
  {
    key: "drawing_dining",
    title: "Drawing and Dining Room",
    items: [
      "Vitrified tile flooring.",
      "Plastered and painted walls with pleasing shades of O.B.D.",
      "Plastered and painted ceiling.",
    ],
    note: "",
  },
  {
    key: "kitchen",
    title: "Kitchen",
    items: [
      "Vitrified tile flooring.",
      "Semi-modular kitchen configuration (see Extra Specifications for optional fully modular upgrade).",
      "Ceramic glazed wall tiles up to two feet above the counter.",
      "Polished granite kitchen platform.",
      "Stainless steel sink.",
      "Plastered and painted ceiling.",
    ],
    note: "Confirm whether semi-modular or fully modular kitchen applies to this unit.",
  },
  {
    key: "master_bedroom",
    title: "Master Bedroom",
    items: [
      "Vitrified tile flooring.",
      "Textured paint on the master wall.",
      "Plastered and painted walls.",
      "Plastered and painted ceiling.",
    ],
    note: "",
  },
  {
    key: "other_bedrooms",
    title: "Other Bedrooms",
    items: [
      "Vitrified tile flooring.",
      "Textured wall paint.",
      "Plastered and painted walls and ceiling.",
    ],
    note: "",
  },
  {
    key: "balconies",
    title: "Balconies",
    items: ["Anti-skid ceramic tile flooring."],
    note: "",
  },
  {
    key: "toilets_bathrooms",
    title: "Toilets and Bathrooms",
    items: [
      "Anti-skid ceramic floor tiles.",
      "Ceramic wall tiles up to door level or approximately seven feet.",
      "ISI-marked chrome-plated fittings and fixtures (as stated in brochure).",
      "Washbasin and WC.",
      "Provision for hot and cold water.",
    ],
    note: "",
  },
  {
    key: "doors_windows",
    title: "Doors and Windows",
    items: [
      "Seasoned hardwood entrance door frame.",
      "Hardwood entrance shutter with designer laminate paneling.",
      "Laminated internal flush doors.",
      "External door and window finishes as specified in the brochure.",
    ],
    note: "",
  },
  {
    key: "staircases",
    title: "Staircases",
    items: [
      "Combination of green and white marble flooring.",
      "Plastered and painted walls and ceiling.",
    ],
    note: "",
  },
  {
    key: "electrical",
    title: "Electrical",
    items: [
      "Concealed copper wiring.",
      "Modular switches and sockets.",
      "Electrical fittings in bedrooms, drawing room, dining room, kitchen and toilets.",
      "Intercom facility.",
      "Provision for TV and DTH connection.",
    ],
    note: "",
  },
  {
    key: "lift_lobby",
    title: "Lift Lobby",
    items: [
      "Combination of green and white marble flooring.",
      "Plastered and painted walls.",
      "One high-speed elevator, as specified in the brochure.",
    ],
    note: "",
  },
];

const EXTRA_SPECS = {
  items: [
    "Fully modular kitchen woodwork with designer laminates.",
    "Modular bedroom cupboards.",
    "Bedroom wall textures.",
    "Decorative false ceiling.",
  ],
  note: "The brochure references both semi-modular and fully modular kitchens. These extra specifications are kept separate so the administrator can confirm which configuration applies to this unit.",
};

const cloneSpecs = () =>
  BROCHURE_TECH_SPECS.map((s) => ({
    key: s.key,
    title: s.title,
    items: [...s.items],
    note: s.note,
  }));

const cloneExtraSpecs = () => ({
  items: [...EXTRA_SPECS.items],
  note: EXTRA_SPECS.note,
});

const copyOptimizedImage = async (sourceDir, sourceFilename, slugPrefix, roomTag) => {
  ensureStorageDirectories();
  const srcPath = path.join(sourceDir, sourceFilename);
  const rawBuffer = await fs.readFile(srcPath);

  const optimizedBuffer = await sharp(rawBuffer)
    .rotate()
    .resize({
      width: 1600,
      height: 1200,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: 84 })
    .toBuffer();

  const outFilename = `${slugPrefix}-${roomTag}-${crypto.randomBytes(6).toString("hex")}.webp`;
  const outPath = path.join(STORAGE_PATHS.properties, outFilename);
  await fs.writeFile(outPath, optimizedBuffer);

  return {
    url: `/uploads/properties/${outFilename}`,
    publicId: outFilename,
    provider: "local",
  };
};

const PROPERTY_DEFS = [
  {
    importKey: "coxora-home-1",
    slug: "home-1",
    title: "Home 1",
    shortDescription:
      "Contemporary residential apartment preview featuring warm cove-lit interiors, slatted wood TV wall, balcony bedroom, and L-shaped modular kitchen.",
    description:
      "Home 1 is presented as a preview listing showcasing contemporary residential interiors with warm ambient cove lighting, light polished flooring, a welcoming entrance living room with a fluted walnut TV feature wall, a well-lit bedroom opening onto a private balcony, and a sleek L-shaped modular kitchen with dark granite countertops.\n\nPricing, exact address, carpet/built-up area, BHK configuration, and sale/rent classification are pending final confirmation and will be updated by Coxora Estates.",
    amenities: ["Intercom", "Elevator", "Modular Kitchen", "Covered Parking"],
    specificationsStatus: "draft",
    specificationsSourceNote:
      "Draft specifications temporarily reused from Home 2 brochure – pending confirmation for Home 1.",
    images: [
      {
        src: "exterior_main",
        roomTag: "exterior",
        label: "Building Exterior",
        caption: "Modern multi-storey residential facade (representative image).",
        isCover: true,
        isRepresentative: true,
      },
      {
        src: "setB_living_entrance",
        roomTag: "living_room",
        label: "Living Room – Entrance View",
        caption: "Living space viewed from the main entrance doorway with seating and dining access.",
        isCover: false,
        isRepresentative: false,
      },
      {
        src: "setB_living_tv",
        roomTag: "living_room",
        label: "Living Room – TV Unit View",
        caption: "Fluted wood TV feature wall with backlit panel, wall-mounted AC, and false ceiling cove lighting.",
        isCover: false,
        isRepresentative: false,
      },
      {
        src: "setB_bedroom",
        roomTag: "bedroom",
        label: "Bedroom with Balcony",
        caption: "Bright bedroom with upholstered headboard, full-height wardrobe, and sliding balcony door.",
        isCover: false,
        isRepresentative: false,
      },
      {
        src: "setB_kitchen",
        roomTag: "kitchen",
        label: "Modular Kitchen",
        caption: "L-shaped modular kitchen with glossy taupe cabinets, dark granite countertop, and stainless steel sink.",
        isCover: false,
        isRepresentative: false,
      },
      {
        src: "setB_balcony",
        roomTag: "balcony",
        label: "Balcony",
        caption: "Glass-railing balcony overlooking greenery with seating corner (representative image).",
        isCover: false,
        isRepresentative: true,
      },
      {
        src: "setB_bathroom",
        roomTag: "bathroom",
        label: "Bathroom",
        caption: "Modern bathroom with glass shower partition, backlit niche, and vanity sink (representative image).",
        isCover: false,
        isRepresentative: true,
      },
    ],
    roomDetails: [
      {
        key: "exterior",
        title: "Building Exterior",
        description:
          "Multi-storey contemporary facade featuring illuminated glass-railing balconies, clean architectural lines, and ground-level covered parking bay.",
        statusNote: "Representative exterior image – pending final confirmation.",
        isRepresentative: true,
      },
      {
        key: "living_room",
        title: "Living Room",
        description:
          "Spacious drawing and living area framed by warm tray-ceiling cove lighting, polished light flooring, L-shaped seating layout, and a fluted wood TV feature wall facing the hardwood main entrance door.",
        statusNote: "",
        isRepresentative: false,
      },
      {
        key: "bedroom",
        title: "Bedroom",
        description:
          "Well-proportioned bedroom featuring recessed cove lighting, built-in full-height wardrobe storage, soft neutral finishes, and direct sliding-door access to the balcony.",
        statusNote: "",
        isRepresentative: false,
      },
      {
        key: "kitchen",
        title: "Kitchen",
        description:
          "L-shaped modular kitchen fitted with glossy upper and lower storage cabinets, polished dark granite counter, stainless steel sink with drainer, dedicated refrigerator bay, and natural ventilation window.",
        statusNote: "",
        isRepresentative: false,
      },
      {
        key: "balcony",
        title: "Balcony",
        description:
          "Covered private balcony with glass railing, tiled anti-skid flooring, outdoor seating nook, and greenery views.",
        statusNote: "Representative image reused from supplied collection.",
        isRepresentative: true,
      },
      {
        key: "bathroom",
        title: "Bathroom",
        description:
          "Contemporary washroom featuring a frameless glass shower partition, wall-hung WC, backlit mirror, wood-accent niche shelf, and vanity countertop basin.",
        statusNote: "Representative image reused from supplied collection.",
        isRepresentative: true,
      },
    ],
  },
  {
    importKey: "coxora-home-2",
    slug: "home-2",
    title: "Home 2",
    shortDescription:
      "Furnished residential apartment preview featuring a bright living room, wardrobe bedroom, galley modular kitchen, glass-shower bathroom, and private balcony.",
    description:
      "Home 2 is presented as a preview listing with calm, sunlit interiors including a furnished living room with wooden entrance door and TV unit, a master bedroom with full-height cream wardrobe and balcony access, a straight modular kitchen with granite countertop and chimney hood, a modern glass-enclosed bathroom, and a sit-out balcony.\n\nTechnical specifications are structured from the provided brochure details (excluding the decorative illustration). Pricing, exact address, carpet/built-up area, BHK configuration, and sale/rent classification remain editable and pending confirmation.",
    amenities: ["Intercom", "Elevator", "Modular Kitchen", "Covered Parking"],
    specificationsStatus: "pending_confirmation",
    specificationsSourceNote:
      "Structured from the supplied brochure specifications text. The original brochure image file was not attached in this upload; religious illustration intentionally excluded from property imagery. Please confirm final unit configuration in Admin Panel.",
    images: [
      {
        src: "exterior_main",
        roomTag: "exterior",
        label: "Building Exterior",
        caption: "Reused modern building exterior image (representative cover image).",
        isCover: true,
        isRepresentative: true,
      },
      {
        src: "setA_living",
        roomTag: "living_room",
        label: "Furnished Living Room",
        caption: "Living room with beige sofa suite, armchair, TV unit, cove lighting, and hardwood main door.",
        isCover: false,
        isRepresentative: false,
      },
      {
        src: "setA_bedroom",
        roomTag: "master_bedroom",
        label: "Bedroom with Wardrobe",
        caption: "Master bedroom with upholstered bed, full-height cream wardrobe, and sliding balcony doors.",
        isCover: false,
        isRepresentative: false,
      },
      {
        src: "setA_kitchen",
        roomTag: "kitchen",
        label: "Modular Kitchen",
        caption: "Galley modular kitchen with cream glossy cabinetry, black chimney/hob, dark granite counter, and sunlit window.",
        isCover: false,
        isRepresentative: false,
      },
      {
        src: "setA_bathroom",
        roomTag: "bathroom",
        label: "Bathroom",
        caption: "Modern bathroom with glass shower enclosure, beige marble-effect tiles, wall-hung WC, and backlit mirror.",
        isCover: false,
        isRepresentative: false,
      },
      {
        src: "setA_balcony",
        roomTag: "balcony",
        label: "Balcony",
        caption: "Private sit-out balcony with rattan armchair, side table, potted plants, and bedroom sliding door.",
        isCover: false,
        isRepresentative: false,
      },
    ],
    roomDetails: [
      {
        key: "exterior",
        title: "Building Exterior",
        description:
          "Modern multi-storey residential building facade with illuminated balconies and ground-level parking.",
        statusNote: "Representative cover image reused from supplied collection.",
        isRepresentative: true,
      },
      {
        key: "living_room",
        title: "Living Room",
        description:
          "Bright drawing and dining space with warm cove lighting, plush neutral seating, wood coffee table, wall-mounted TV console, large grilled window, and hardwood entrance door.",
        statusNote: "",
        isRepresentative: false,
      },
      {
        key: "master_bedroom",
        title: "Master Bedroom",
        description:
          "Serene master suite with full-height built-in cream wardrobe, upholstered bed with bedside tables, soft recessed lighting, and sliding glass doors opening to the balcony.",
        statusNote: "",
        isRepresentative: false,
      },
      {
        key: "kitchen",
        title: "Kitchen",
        description:
          "Sleek galley modular kitchen featuring glossy cream cabinetry, dark granite worktop, built-in gas hob with black chimney hood, stainless steel sink, under-cabinet LED strip lighting, and large window.",
        statusNote: "",
        isRepresentative: false,
      },
      {
        key: "bathroom",
        title: "Bathrooms",
        description:
          "Well-appointed bathroom with glass-enclosed shower zone, neutral stone-effect wall tiling, exhaust ventilation window, wall-hung WC, backlit mirror, and storage vanity.",
        statusNote: "",
        isRepresentative: false,
      },
      {
        key: "balcony",
        title: "Balcony",
        description:
          "Covered private balcony with anti-skid tiled flooring, sturdy metal railing, wall sconce lighting, and seating space overlooking neighboring residential streets.",
        statusNote: "",
        isRepresentative: false,
      },
    ],
  },
  {
    importKey: "coxora-home-3",
    slug: "home-3",
    title: "Home 3",
    shortDescription:
      "Independent residential preview listing with modern exterior, modular kitchen, bathroom, living room, bedroom, and balcony gallery.",
    description:
      "Home 3 is an independently managed property listing in the Coxora Estates portfolio featuring modern residential exterior and interior imagery. All gallery images and brochure-based technical specifications are editable individually inside the Admin Panel.\n\nNote: Dedicated floor plan and entrance corridor photographs were not included in the current upload and are ready to be uploaded via the Admin Panel. Pricing, exact location, carpet/built-up area, BHK configuration, and sale/rent purpose are pending confirmation.",
    amenities: ["Intercom", "Elevator", "Modular Kitchen", "Covered Parking"],
    specificationsStatus: "pending_confirmation",
    specificationsSourceNote:
      "Structured baseline specifications loaded from provided brochure text. Two-column specifications brochure image was not attached in this upload; please review and update in Admin Panel.",
    images: [
      {
        src: "exterior_main",
        roomTag: "exterior",
        label: "Modern Building Exterior",
        caption: "Modern multi-storey building exterior at dusk (representative cover image).",
        isCover: true,
        isRepresentative: true,
      },
      {
        src: "setB_kitchen",
        roomTag: "kitchen",
        label: "Modular Kitchen",
        caption: "L-shaped modular kitchen with glossy cabinets and dark granite counter (representative image).",
        isCover: false,
        isRepresentative: true,
      },
      {
        src: "setB_bathroom",
        roomTag: "bathroom",
        label: "Bathroom",
        caption: "Contemporary bathroom with glass shower partition and backlit mirror (representative image).",
        isCover: false,
        isRepresentative: true,
      },
      {
        src: "setB_living_entrance",
        roomTag: "living_room",
        label: "Living Room",
        caption: "Living room entrance view with seating and TV wall (representative image).",
        isCover: false,
        isRepresentative: true,
      },
      {
        src: "setB_living_tv",
        roomTag: "living_room",
        label: "Living Room – TV Wall",
        caption: "Fluted walnut TV unit with cove ceiling lighting (representative image).",
        isCover: false,
        isRepresentative: true,
      },
      {
        src: "setB_bedroom",
        roomTag: "master_bedroom",
        label: "Master Bedroom",
        caption: "Bedroom with built-in wardrobe and balcony sliding door (representative image).",
        isCover: false,
        isRepresentative: true,
      },
      {
        src: "setB_balcony",
        roomTag: "balcony",
        label: "Balcony",
        caption: "Glass-railing balcony with seating corner and greenery view (representative image).",
        isCover: false,
        isRepresentative: true,
      },
    ],
    roomDetails: [
      {
        key: "exterior",
        title: "Building Exterior",
        description:
          "Modern multi-storey residential facade with warm architectural lighting and ground-level parking.",
        statusNote: "Representative image – replaceable in Admin Panel.",
        isRepresentative: true,
      },
      {
        key: "living_room",
        title: "Living Room",
        description:
          "Open-plan drawing and living area with cove lighting, TV unit wall, and seamless circulation toward bedroom and kitchen.",
        statusNote: "Representative image reused from supplied collection.",
        isRepresentative: true,
      },
      {
        key: "master_bedroom",
        title: "Master Bedroom",
        description:
          "Comfortable master bedroom with wardrobe storage, recessed ceiling lighting, and balcony access.",
        statusNote: "Representative image reused from supplied collection.",
        isRepresentative: true,
      },
      {
        key: "other_bedroom",
        title: "Other Bedrooms",
        description:
          "Details and bedroom count pending confirmation. Brochure specifies vitrified tile flooring, textured wall paint, and plastered painted walls and ceiling.",
        statusNote: "Photos pending upload.",
        isRepresentative: false,
      },
      {
        key: "kitchen",
        title: "Kitchen",
        description:
          "Modular L-shaped kitchen layout with dark granite counter, stainless steel sink, and sunlit window.",
        statusNote: "Representative image reused from supplied collection.",
        isRepresentative: true,
      },
      {
        key: "bathroom",
        title: "Bathrooms",
        description:
          "Modern bathroom finish with glass shower partition, ceramic wall tiling, wall-hung WC, and vanity basin.",
        statusNote: "Representative image reused from supplied collection.",
        isRepresentative: true,
      },
      {
        key: "balcony",
        title: "Balcony",
        description:
          "Covered balcony with glass railing, tiled flooring, and open views.",
        statusNote: "Representative image reused from supplied collection.",
        isRepresentative: true,
      },
      {
        key: "entrance_corridor",
        title: "Entrance Corridor",
        description:
          "Dedicated entrance corridor details and photograph are pending upload via the Admin Panel.",
        statusNote: "Image pending upload.",
        isRepresentative: false,
      },
    ],
  },
  {
    importKey: "coxora-home-4",
    slug: "home-4",
    title: "Home 4",
    shortDescription:
      "Independent residential preview listing sharing representative imagery and editable baseline specifications with its own separate database record.",
    description:
      "Home 4 is created as a completely independent property record in Coxora Estates. Editing Home 4's title, price, location, images, room descriptions, floor plan, or specifications will never affect Home 3 or any other listing.\n\nNote: Dedicated floor plan and entrance corridor photographs were not included in the current upload and can be added individually via the Admin Panel. Pricing, exact location, area, BHK configuration, and sale/rent purpose remain pending confirmation.",
    amenities: ["Intercom", "Elevator", "Modular Kitchen", "Covered Parking"],
    specificationsStatus: "pending_confirmation",
    specificationsSourceNote:
      "Structured baseline specifications loaded from provided brochure text. Two-column specifications brochure image was not attached in this upload; edits here apply strictly to Home 4.",
    images: [
      {
        src: "exterior_main",
        roomTag: "exterior",
        label: "Modern Building Exterior",
        caption: "Modern multi-storey building exterior at dusk (representative cover image).",
        isCover: true,
        isRepresentative: true,
      },
      {
        src: "setB_kitchen",
        roomTag: "kitchen",
        label: "Modular Kitchen",
        caption: "L-shaped modular kitchen with glossy cabinets and dark granite counter (representative image).",
        isCover: false,
        isRepresentative: true,
      },
      {
        src: "setB_bathroom",
        roomTag: "bathroom",
        label: "Bathroom",
        caption: "Contemporary bathroom with glass shower partition and backlit mirror (representative image).",
        isCover: false,
        isRepresentative: true,
      },
      {
        src: "setB_living_entrance",
        roomTag: "living_room",
        label: "Living Room",
        caption: "Living room entrance view with seating and TV wall (representative image).",
        isCover: false,
        isRepresentative: true,
      },
      {
        src: "setB_living_tv",
        roomTag: "living_room",
        label: "Living Room – TV Wall",
        caption: "Fluted walnut TV unit with cove ceiling lighting (representative image).",
        isCover: false,
        isRepresentative: true,
      },
      {
        src: "setB_bedroom",
        roomTag: "master_bedroom",
        label: "Master Bedroom",
        caption: "Bedroom with built-in wardrobe and balcony sliding door (representative image).",
        isCover: false,
        isRepresentative: true,
      },
      {
        src: "setB_balcony",
        roomTag: "balcony",
        label: "Balcony",
        caption: "Glass-railing balcony with seating corner and greenery view (representative image).",
        isCover: false,
        isRepresentative: true,
      },
    ],
    roomDetails: [
      {
        key: "exterior",
        title: "Building Exterior",
        description:
          "Modern multi-storey residential facade with warm architectural lighting and ground-level parking.",
        statusNote: "Representative image – replaceable in Admin Panel.",
        isRepresentative: true,
      },
      {
        key: "living_room",
        title: "Living Room",
        description:
          "Open-plan drawing and living area with cove lighting, TV unit wall, and seamless circulation toward bedroom and kitchen.",
        statusNote: "Representative image reused from supplied collection.",
        isRepresentative: true,
      },
      {
        key: "master_bedroom",
        title: "Master Bedroom",
        description:
          "Comfortable master bedroom with wardrobe storage, recessed ceiling lighting, and balcony access.",
        statusNote: "Representative image reused from supplied collection.",
        isRepresentative: true,
      },
      {
        key: "other_bedroom",
        title: "Other Bedrooms",
        description:
          "Details and bedroom count pending confirmation. Brochure specifies vitrified tile flooring, textured wall paint, and plastered painted walls and ceiling.",
        statusNote: "Photos pending upload.",
        isRepresentative: false,
      },
      {
        key: "kitchen",
        title: "Kitchen",
        description:
          "Modular L-shaped kitchen layout with dark granite counter, stainless steel sink, and sunlit window.",
        statusNote: "Representative image reused from supplied collection.",
        isRepresentative: true,
      },
      {
        key: "bathroom",
        title: "Bathrooms",
        description:
          "Modern bathroom finish with glass shower partition, ceramic wall tiling, wall-hung WC, and vanity basin.",
        statusNote: "Representative image reused from supplied collection.",
        isRepresentative: true,
      },
      {
        key: "balcony",
        title: "Balcony",
        description:
          "Covered balcony with glass railing, tiled flooring, and open views.",
        statusNote: "Representative image reused from supplied collection.",
        isRepresentative: true,
      },
      {
        key: "entrance_corridor",
        title: "Entrance Corridor",
        description:
          "Dedicated entrance corridor details and photograph are pending upload via the Admin Panel.",
        statusNote: "Image pending upload.",
        isRepresentative: false,
      },
    ],
  },
];

async function run() {
  const sourceDirArg = process.argv.find((a) => a.startsWith("--images-dir="));
  const sourceDir = sourceDirArg
    ? sourceDirArg.slice("--images-dir=".length)
    : DEFAULT_UPLOAD_DIR;

  await connectDB();

  const category =
    (await Category.findOne({ slug: "apartments" })) ||
    (await Category.findOne({ isActive: true }).sort({ displayOrder: 1 }));

  if (!category) {
    throw new Error(
      "No active property category found in database. Run seed:categories first."
    );
  }

  const actorAdmin = await User.findOne({
    role: { $in: [ROLES.SUPER_ADMIN, ROLES.ADMIN] },
    isActive: true,
  });

  let createdCount = 0;
  let skippedCount = 0;

  for (const def of PROPERTY_DEFS) {
    const existing = await Property.findOne({ importKey: def.importKey });
    if (existing) {
      console.log(
        `SKIPPED "${def.title}" (${def.importKey}) — already exists as ${existing.propertyCode} (id: ${existing._id}). Manual edits preserved.`
      );
      skippedCount += 1;
      continue;
    }

    const propertyImages = [];
    for (let i = 0; i < def.images.length; i += 1) {
      const imgDef = def.images[i];
      const srcFilename = SOURCE_IMAGES[imgDef.src];
      const uploaded = await copyOptimizedImage(
        sourceDir,
        srcFilename,
        def.slug,
        imgDef.roomTag
      );
      propertyImages.push({
        ...uploaded,
        isCover: imgDef.isCover,
        order: i,
        caption: imgDef.caption,
        label: imgDef.label,
        roomTag: imgDef.roomTag,
        isRepresentative: imgDef.isRepresentative,
      });
    }

    const propertyCode = await generateReadableId("property");
    const doc = await Property.create({
      importKey: def.importKey,
      propertyCode,
      title: def.title,
      slug: def.slug,
      category: category._id,
      listingPurpose: LISTING_PURPOSES.UNASSIGNED,
      shortDescription: def.shortDescription,
      description: def.description,
      price: 0,
      monthlyRent: 0,
      securityDeposit: 0,
      maintenanceCharges: 0,
      isNegotiable: false,
      city: "",
      state: "",
      locality: "",
      sector: "",
      fullAddress: "",
      pinCode: "",
      carpetArea: 0,
      builtUpArea: 0,
      areaUnit: "sq.ft",
      bedrooms: null,
      bathrooms: null,
      balconies: null,
      floorNumber: null,
      totalFloors: null,
      furnishingStatus: "unfurnished",
      propertyFacing: "",
      parkingAvailability: "",
      propertyAge: "",
      constructionStatus: "ready_to_move",
      amenities: def.amenities,
      roomDetails: def.roomDetails,
      technicalSpecifications: cloneSpecs(),
      extraSpecifications: cloneExtraSpecs(),
      specificationsStatus: def.specificationsStatus,
      specificationsSourceNote: def.specificationsSourceNote,
      isDetailsComplete: false,
      isPreviewListing: true,
      images: propertyImages,
      floorPlan: {
        url: "",
        publicId: "",
        provider: "local",
        caption: "",
        isRepresentative: false,
        note: "Floor plan illustration pending upload via Admin Panel.",
      },
      isFeatured: true,
      isPremiumProject: false,
      publicationStatus: PUBLICATION_STATUSES.PUBLISHED,
      availabilityStatus: AVAILABILITY_STATUSES.AVAILABLE,
      isDeleted: false,
      isDemo: false,
      createdBy: actorAdmin?._id || null,
      updatedBy: actorAdmin?._id || null,
    });

    createdCount += 1;
    console.log(
      `CREATED "${doc.title}" | id: ${doc._id} | code: ${doc.propertyCode} | slug: ${doc.slug} | images: ${doc.images.length}`
    );
  }

  console.log(
    `\nImport complete in "${mongoose.connection.name}": ${createdCount} created, ${skippedCount} skipped (idempotent).`
  );
  await mongoose.connection.close();
}

run().catch(async (err) => {
  console.error("importNewListings failed:", err);
  await mongoose.connection.close().catch(() => {});
  process.exit(1);
});
