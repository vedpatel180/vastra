export type CategorySlug = 'women' | 'men' | 'ethnic' | 'western' | 'footwear' | 'accessories';

export type GarmentType =
  | 'kurta'
  | 'saree'
  | 'jacket'
  | 'trousers'
  | 'dress'
  | 'shirt'
  | 'shoe'
  | 'bag'
  | 'scarf'
  | 'jewelry';

export type WeavePattern = 'plain' | 'striped' | 'zari' | 'check' | 'textured' | 'pleated';

export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP' | 'AED';
export type LanguageCode = 'en' | 'hi' | 'mr' | 'ta';

export interface Product {
  id: string;
  sku: string;
  name: string;
  brand: string;
  category: CategorySlug;
  subcategory: string;
  priceInr: number;
  mrpInr: number;
  colorName: string;
  colorHex: string;
  secondaryHex: string;
  sizes: string[];
  fabric: string;
  garmentType: GarmentType;
  weavePattern: WeavePattern;
  deliveryDays: number;
  exchangeDays: number;
  occasion: string[];
  rating: number;
  reviewCount: number;
  inStock: boolean;
  isFeatured?: boolean;
  isNew?: boolean;
  editorialImage: string;
  description: string;
  careInstructions: string;
  origin: string;
  expectedWearsDefault: number;
}

export interface Category {
  slug: CategorySlug;
  nameKey: string;
  label: string;
  tagline: string;
  editorialImage: string;
  subcategories: string[];
}

export interface Coupon {
  code: string;
  description: string;
  discountType: 'percent' | 'flat';
  value: number;
  minOrderInr: number;
  maxDiscountInr?: number;
}

export interface CartItem {
  productId: string;
  size: string;
  quantity: number;
}

export interface WardrobeItem {
  id: string;
  name: string;
  type: GarmentType;
  colorName: string;
  colorHex: string;
  imageUrl?: string;
  fabric?: string;
  addedAt: string;
}

export interface Address {
  fullName: string;
  phone: string;
  line1: string;
  city: string;
  state: string;
  pincode: string;
}

export type PaymentMethod = 'upi' | 'card' | 'cod';

export type OrderStatus = 'Confirmed' | 'Packed' | 'Shipped' | 'Out for Delivery' | 'Delivered';

export interface Order {
  id: string;
  createdAt: string;
  estimatedDelivery: string;
  items: Array<{
    productId: string;
    name: string;
    brand: string;
    size: string;
    quantity: number;
    priceInr: number;
    colorHex: string;
    garmentType: GarmentType;
    editorialImage: string;
  }>;
  subtotalInr: number;
  discountInr: number;
  shippingInr: number;
  totalInr: number;
  couponCode?: string;
  address: Address;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  timeline: Array<{ step: OrderStatus; timestamp: string; note: string }>;
}

export interface ReturnRequest {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  type: 'return' | 'exchange';
  reason: string;
  newSize?: string;
  status: 'Requested' | 'Pickup Scheduled' | 'Completed';
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  authProvider: 'email' | 'phone' | 'google';
  memberSince: string;
}

export interface FriendParticipant {
  id: string;
  name: string;
  role: string;
  garmentType: GarmentType;
  defaultColorName: string;
  defaultColorHex: string;
  note: string;
}

export interface OccasionVoteState {
  occasionTitle: string;
  paletteTheme: string;
  choices: Record<string, { colorName: string; colorHex: string; garmentType: GarmentType }>;
  votes: Record<string, string[]>; // participantId -> array of voter names
}

export interface FilterState {
  category?: CategorySlug | 'all';
  subcategories: string[];
  colors: string[];
  sizes: string[];
  maxPriceInr: number;
  sortBy: 'featured' | 'price_asc' | 'price_desc' | 'rating' | 'delivery';
  eventDate?: string; // ISO YYYY-MM-DD for Deadline Mode
  occasion?: string;
}
