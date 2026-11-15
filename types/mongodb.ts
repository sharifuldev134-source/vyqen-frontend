/**
 * ==============================================================================
 * VYQEN ATELIER — MONGODB DATA SCHEMAS & TYPESCRIPT INTERFACES
 * ==============================================================================
 * Pure TypeScript database interfaces for Vyqen Luxury Lighting Platform.
 * No external runtime dependencies or database driver installations required.
 * Fully compatible with native MongoDB Node Driver, Mongoose, and Prisma.
 */

// ------------------------------------------------------------------------------
// 1. COMMON MONGODB TYPES
// ------------------------------------------------------------------------------

/** MongoDB ObjectId representation (string or driver ObjectId) */
export type MongoId = string;

/** Standard timestamps attached to MongoDB documents */
export interface ITimestamps {
  createdAt: Date;
  updatedAt: Date;
}

/** Supported store currencies */
export type StoreCurrency = "USD" | "BDT" | "EUR";

/** Delivery zones for Bangladesh shipping */
export type DeliveryZone = "inside" | "outside"; // "inside" = Inside Dhaka (60 Tk), "outside" = Outside Dhaka (120 Tk)

/** Order workflow statuses */
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "crafting"
  | "shipped"
  | "delivered"
  | "cancelled";

/** Payment statuses */
export type PaymentStatus = "pending" | "paid" | "cash_on_delivery" | "refunded" | "failed";

/** Payment methods */
export type PaymentMethod = "COD" | "Card" | "bKash" | "Nagad" | "BankTransfer";

// ------------------------------------------------------------------------------
// 2. CATEGORY INTERFACES
// ------------------------------------------------------------------------------

export interface ICategory extends ITimestamps {
  _id?: MongoId;
  name: string; // e.g. "Table Lamps", "Pendant Chandeliers", "Sculptural Floor Arcs"
  slug: string; // e.g. "table-lamps", "pendant-chandeliers", "floor-lamps"
  title: string; // Curated title e.g. "Sculptural Illumination for Desks & Bedside"
  description: string;
  image: string; // Cover thumbnail URL
  bannerImage?: string; // High-res banner image URL
  accentColor?: string; // Terracotta / amber hex (e.g. "#FF6A1A")
  designCount: number; // e.g. 4
  displayOrder: number; // Sorting order on landing page & catalog
  isActive: boolean;
  featured: boolean; // Show in curated spotlight section
  metaTitle?: string;
  metaDescription?: string;
}

// ------------------------------------------------------------------------------
// 3. PRODUCT & CATEGORY-WISE PRODUCT INTERFACES
// ------------------------------------------------------------------------------

/** 3D Interactive Procedural Lamp Configuration (Three.js integration) */
export interface ILamp3DConfig {
  has3DModel: boolean;
  modelType?: "cone" | "dome" | "drum" | "globe" | "tulip" | "prism" | "column";
  shadeDimensions?: [number, number, number, number]; // [topRadius, bottomRadius, height, radialSegments]
  colorHex?: string; // Shade hex color (e.g. "#FF6A1A", "#E23D6B")
  stemHeight?: number;
  hasDome?: boolean;
  hasGlobe?: boolean;
  hasRot45?: boolean;
  pullCordLength?: number;
  defaultLightState?: boolean;
}

/** Lighting technical specifications */
export interface ILightingSpecs {
  lumens: string; // e.g. "650 lm"
  colorTemperature: string; // e.g. "2200K - 2700K Circadian Dimmable"
  wattage: string; // e.g. "6W Integrated LED"
  voltage: string; // e.g. "100V - 240V Universal Driver"
  cri: string; // e.g. "95+ High CRI"
  bulbType: string; // e.g. "E27 Integrated / Replaceable"
}

/** Physical dimensions & craftsmanship materials */
export interface IProductCraftsmanship {
  designer: string; // e.g. "Elena Rostova", "Vyqen Atelier"
  dimensions: string; // e.g. "H 38cm × W 24cm × D 24cm"
  netWeightKg?: number;
  materials: string[]; // e.g. ["Solid Spun Brass", "Mouth-blown Amber Glass", "Braided Cotton Cable"]
  originCountry: string; // e.g. "Italy", "Artisan Studio"
  cordLengthMeters?: number; // e.g. 2.0
}

/** Complete MongoDB Product Document */
export interface IProduct extends ITimestamps {
  _id?: MongoId;
  sku: string; // Unique stock keeping unit e.g. "VYQ-TBL-001"
  name: string; // e.g. "Solis Amber Luminaire"
  slug: string; // e.g. "solis-amber-table-lamp"
  tagline: string; // Short poetic description

  // Category Reference & Categorization
  categoryId: MongoId; // Reference to ICategory._id
  categorySlug: string; // Redundant index for fast query filtering
  categoryName: string; // Display category name

  // Pricing & Inventory
  price: number; // Base price in USD or primary store currency
  originalPrice?: number; // Strikethrough price for discounts
  bdtPrice?: number; // Optional pre-calculated BDT price
  inStock: boolean;
  stockQuantity: number;
  lowStockThreshold?: number;

  // Media & Visuals
  image: string; // Primary thumbnail
  secondaryImage?: string; // Hover state image
  gallery: string[]; // Full photo gallery URLs

  // Badges & Status
  badge?: "Best Seller" | "Artisan Choice" | "New" | "Limited Edition";
  featured: boolean; // Shown in Atelier Highlights
  isActive: boolean;

  // Specifications
  specs: ILightingSpecs;
  craftsmanship: IProductCraftsmanship;
  lamp3D?: ILamp3DConfig;

  // Rich Content
  description: string;
  features: string[]; // Bulleted feature highlights

  // Ratings & Reviews aggregate
  rating: number; // Average rating e.g. 4.9
  reviewsCount: number; // Total reviews count e.g. 84
}

/** Category-wise Product Listing Response (Populated Aggregation) */
export interface ICategoryWithProducts {
  category: ICategory;
  products: IProduct[];
  totalProducts: number;
}

// ------------------------------------------------------------------------------
// 4. ORDER & ORDERED PRODUCT INTERFACES
// ------------------------------------------------------------------------------

/** Individual item inside an order (snapshot of product at purchase time) */
export interface IOrderItem {
  productId: MongoId;
  productSku: string;
  productName: string;
  productSlug: string;
  categoryName: string;
  image: string;
  unitPrice: number; // Price per unit at purchase time
  quantity: number;
  selectedTemp?: string; // e.g. "2700K Warm Sunset", "2200K Candlelight"
  itemTotal: number; // unitPrice * quantity
}

/** Delivery Destination / Shipping Address details */
export interface IDeliveryDestination {
  fullName: string;
  email: string;
  contactPhone: string;
  streetAddress: string;
  city: string; // e.g. "Dhaka", "Chittagong", etc.
  country: string; // Default: "Bangladesh"
  postalCode?: string;
  orderNotes?: string; // Description / Landmark / Special instructions
}

/** Order Delivery and Shipping Calculation */
export interface IDeliveryDetails {
  zone: DeliveryZone; // "inside" = Inside Dhaka, "outside" = Outside Dhaka
  deliveryFee: number; // 60 Tk for inside Dhaka, 120 Tk for outside Dhaka
  carrierName?: string; // e.g. "Steadfast", "RedX", "Paperfly", "White-Glove Courier"
  trackingNumber?: string;
  estimatedDeliveryDays?: string; // e.g. "24-48 Hours Express", "2-3 Days"
}

/** Order Status History / Tracking Event */
export interface IOrderTimelineEvent {
  status: OrderStatus;
  title: string;
  description: string;
  timestamp: Date;
  updatedBy?: string;
}

/** Complete MongoDB Order Document */
export interface IOrder extends ITimestamps {
  _id?: MongoId;
  orderNumber: string; // e.g. "VYQ-829143"
  customerId?: MongoId; // Optional reference if customer is registered

  // Customer & Delivery Information
  customer: IDeliveryDestination;
  delivery: IDeliveryDetails;

  // Order Items
  items: IOrderItem[];
  totalItemsCount: number;

  // Financial Breakdown
  currency: StoreCurrency; // "BDT" | "USD" | "EUR"
  itemsSubtotal: number;
  discount: number; // Discount applied via coupon code
  couponCode?: string;
  deliveryCharge: number; // 60 BDT (inside) or 120 BDT (outside)
  totalAmountDue: number; // (itemsSubtotal - discount) + deliveryCharge

  // Payment Details
  paymentMethod: PaymentMethod; // "COD" (Cash on Delivery) by default
  paymentStatus: PaymentStatus;
  transactionId?: string;
  paidAt?: Date;

  // Order Lifecycle
  orderStatus: OrderStatus;
  timeline: IOrderTimelineEvent[];

  // Admin notes
  internalNotes?: string;
  isArchived?: boolean;
}

// ------------------------------------------------------------------------------
// 5. INQUIRY / BESPOKE COMMISSION REQUEST (Contact Us)
// ------------------------------------------------------------------------------

export interface IContactInquiry extends ITimestamps {
  _id?: MongoId;
  fullName: string;
  email: string;
  phone: string;
  description: string; // Message / spatial dimensions / room inquiry
  status: "new" | "in_review" | "contacted" | "closed";
  assignedTo?: string;
  responseNotes?: string;
}

// ------------------------------------------------------------------------------
// 6. PRODUCT REVIEW & TESTIMONIAL INTERFACE
// ------------------------------------------------------------------------------

export interface IProductReview extends ITimestamps {
  _id?: MongoId;
  productId: MongoId;
  customerName: string;
  customerEmail: string;
  rating: number; // 1 to 5
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  isApproved: boolean; // Moderation flag
}

// ------------------------------------------------------------------------------
// 7. USER / CUSTOMER PROFILE INTERFACE
// ------------------------------------------------------------------------------

export interface ICustomer extends ITimestamps {
  _id?: MongoId;
  fullName: string;
  email: string;
  phone?: string;
  savedAddresses?: IDeliveryDestination[];
  wishlistProductIds: MongoId[];
  totalOrdersCount: number;
  totalSpent: number;
  lastLoginAt?: Date;
  isActive: boolean;
}
