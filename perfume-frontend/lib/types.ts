export interface Brand {
  id: number;
  name: string;
  slug: string;
  logo?: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
}

export interface ProductImage {
  id: number;
  image: string;
  alt_text: string;
  is_primary: boolean;
}

export interface Review {
  id: number;
  user: string;
  rating: number;
  comment: string;
  created_at: string;
}

export interface Perfume {
  id: number;
  name: string;
  slug: string;
  brand: Brand;
  category: Category | null;
  description?: string;
  top_notes?: string;
  heart_notes?: string;
  base_notes?: string;
  concentration: string;
  gender: string;
  volume_ml: number;
  price: string;
  compare_at_price?: string | null;
  discount_percent: number;
  sku?: string;
  stock_quantity: number;
  in_stock: boolean;
  is_low_stock?: boolean;
  is_featured?: boolean;
  primary_image?: string | null;
  images?: ProductImage[];
  reviews?: Review[];
  average_rating?: number | null;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface CartItem {
  id: number;
  perfume: number;
  perfume_detail: Perfume;
  quantity: number;
  subtotal: string;
}

export interface Cart {
  id: number;
  items: CartItem[];
  total: string;
  item_count: number;
}

export interface OrderItem {
  id: number;
  perfume: number;
  perfume_name: string;
  unit_price: string;
  quantity: number;
  subtotal: string;
}

export interface Order {
  id: number;
  order_number: string;
  status: string;
  shipping_full_name: string;
  shipping_line1: string;
  shipping_line2?: string;
  shipping_city: string;
  shipping_state?: string;
  shipping_postal_code: string;
  shipping_country: string;
  shipping_phone?: string;
  subtotal: string;
  shipping_fee: string;
  tax: string;
  total: string;
  tracking_number?: string;
  notes?: string;
  items: OrderItem[];
  created_at: string;
}

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  phone?: string;
  is_verified: boolean;
}
