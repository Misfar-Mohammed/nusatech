export type UserRole = "customer" | "admin";

export interface Profile {
  id: string;
  email: string | null;
  full_name: string;
  phone: string;
  role: UserRole;
  created_at: string;
}

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: "phones" | "audio" | "wearables" | "power" | "accessories";
  price_idr: number;
  original_price_idr: number | null;
  stock: number;
  short_description: string;
  description: string;
  specs: Record<string, string>;
  colors: ProductColor[];
  storages: string[];
  image_url: string;
  gallery_urls: string[];
  is_featured: boolean;
  is_active: boolean;
  created_at: string;
}

export type OrderStatus =
  | "pending"
  | "accepted"
  | "packed"
  | "shipped"
  | "delivered"
  | "rejected"
  | "cancelled";

export interface Order {
  id: string;
  order_number: string;
  user_id: string;
  customer_name: string;
  customer_phone: string;
  delivery_address: string;
  delivery_method: "standard" | "express" | "pickup";
  payment_method: "cod" | "bank_transfer";
  subtotal_idr: number;
  discount_idr: number;
  delivery_fee_idr: number;
  total_idr: number;
  status: OrderStatus;
  rejection_reason: string | null;
  coupon_code?: string | null;
  pickup_branch?: string | null;
  pickup_slot?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Coupon {
  id: string;
  code: string;
  discount_type: "percent" | "fixed";
  discount_value: number;
  min_order_idr: number;
  max_uses: number | null;
  used_count: number;
  is_active: boolean;
}

export interface SavedAddress {
  id: string;
  user_id: string;
  label: string;
  recipient_name: string;
  phone: string;
  address_line: string;
  is_default: boolean;
}

export interface AppNotification {
  id: string;
  user_id: string;
  title: string;
  body: string;
  link: string;
  is_read: boolean;
  created_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  product_name: string;
  selected_color: string;
  selected_storage: string;
  unit_price_idr: number;
  quantity: number;
  line_total_idr: number;
}

export interface Review {
  id: string;
  product_id: string;
  user_id: string;
  order_id: string;
  rating: number;
  comment: string;
  created_at: string;
}
