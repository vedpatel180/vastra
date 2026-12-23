import productsData from './products.json';
import categoriesData from './categories.json';
import couponsData from './coupons.json';
import friendsData from './friends.json';
import type { Category, Coupon, FriendParticipant, Product } from '../types';

/**
 * Unified mock data access layer.
 * Swap these functions with real HTTP fetches when connecting a backend API.
 */
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const ALL_PRODUCTS: Product[] = productsData as Product[];
const ALL_CATEGORIES: Category[] = categoriesData as Category[];
const ALL_COUPONS: Coupon[] = couponsData as Coupon[];
const ALL_FRIENDS: FriendParticipant[] = friendsData as FriendParticipant[];

export function getProductsSync(): Product[] {
  return ALL_PRODUCTS;
}

export function getProductByIdSync(id: string): Product | undefined {
  return ALL_PRODUCTS.find((p) => p.id === id);
}

export function getCategoriesSync(): Category[] {
  return ALL_CATEGORIES;
}

export function getCouponsSync(): Coupon[] {
  return ALL_COUPONS;
}

export function getFriendsSync(): FriendParticipant[] {
  return ALL_FRIENDS;
}

export async function fetchProducts(delayMs = 180): Promise<Product[]> {
  await wait(delayMs);
  return ALL_PRODUCTS;
}

export async function fetchProductById(id: string, delayMs = 150): Promise<Product | null> {
  await wait(delayMs);
  return ALL_PRODUCTS.find((p) => p.id === id) ?? null;
}

export async function fetchCategories(delayMs = 120): Promise<Category[]> {
  await wait(delayMs);
  return ALL_CATEGORIES;
}

export async function searchProducts(query: string, delayMs = 160): Promise<Product[]> {
  await wait(delayMs);
  const q = query.trim().toLowerCase();
  if (!q) return ALL_PRODUCTS;
  return ALL_PRODUCTS.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.subcategory.toLowerCase().includes(q) ||
      p.fabric.toLowerCase().includes(q) ||
      p.colorName.toLowerCase().includes(q) ||
      p.origin.toLowerCase().includes(q) ||
      p.occasion.some((o) => o.toLowerCase().includes(q))
  );
}

export async function validateCouponCode(code: string): Promise<Coupon | null> {
  await wait(120);
  const normalized = code.trim().toUpperCase();
  return ALL_COUPONS.find((c) => c.code === normalized) ?? null;
}
