import { Timestamp } from "firebase/firestore";

// ==========================================
// 1. PRODUCTS COLLECTION
// Collection path: /products
// ==========================================

export type ProductCategory = "book" | "card";

interface BaseProduct {
  id: string;
  title: string;
  description: string;
  price: number;
  category: ProductCategory;
  images: string[];
  stock: number;
  createdAt: Timestamp;
}

export interface BookProduct extends BaseProduct {
  category: "book";
  condition: string; // e.g., "New", "Used - Good", "Used - Fair"
  author: string;
  publisher: string;
  year: number;
  isbn?: string;
}

export interface CardProduct extends BaseProduct {
  category: "card";
  isOfficial: boolean;
  group: string; // e.g., "BTS", "Blackpink"
  availableOptions: {
    sleeve: boolean;
    toploader: boolean;
  };
}

export type Product = BookProduct | CardProduct;

// ==========================================
// 2. ORDERS COLLECTION
// Collection path: /orders
// ==========================================

export type OrderStatus = "paid" | "processing" | "shipped" | "delivered";

export interface OrderItem {
  productId: string;
  title: string;
  price: number;
  quantity: number;
  image: string;
  // Snapshot of specific options selected at time of purchase
  options?: {
    sleeve?: string;
    toploader?: string;
  };
}

export interface ShippingInfo {
  method: "pac" | "sedex" | "pickup";
  cost: number;
  trackingCode?: string;
  address: UserAddress;
}

export interface PaymentInfo {
  method: string;
  status?: string;
}

export interface Order {
  id: string;
  userId: string | null; // Nullable for guest checkout
  customerName?: string;
  items: OrderItem[];
  total: number;
  shipping: ShippingInfo;
  payment?: PaymentInfo;
  status: OrderStatus;
  createdAt: Timestamp;
  updatedAt?: Timestamp;
}

// ==========================================
// 3. USERS COLLECTION
// Collection path: /users
// ==========================================

export interface UserAddress {
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
  zipCode: string;
}

export interface User {
  id: string; // Matches Auth UID
  name: string;
  email: string;
  role?: "admin" | "seller" | "customer";
  address?: UserAddress;
  createdAt: Timestamp;
  wishlist?: string[]; // Array of Product IDs
}

// ==========================================
// 4. SETTINGS COLLECTION
// Collection path: /settings
// Document ID: 'general'
// ==========================================

export interface StoreSettings {
  storeName: string;
  description: string;
  currency: string;
  shippingBasePrice: number;
  freeShippingThreshold: number;
  updatedAt?: Timestamp;
}
