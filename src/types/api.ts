// Shapes of what the backend returns, written from app/schemas/*.py.
// Money arrives as a JSON number even where the backend uses Decimal, so every
// amount is typed number and converted with Number() at the point of use.

export type Role = 'customer' | 'seller' | 'admin';
export type Lang = 'en' | 'ar';
export type Theme = 'light' | 'dark';

export interface User {
  id: number;
  full_name: string;
  email: string;
  phone: string | null;
  address: string | null;
  role: Role;
  is_admin: boolean;
  is_active: boolean;
  created_at: string;
  profile_image: string | null;
}

export interface UserProfile {
  id: number;
  user_id: number;
  full_name: string;
  phone: string;
  address: string;
  city: string | null;
  postal_code: string | null;
  profile_image: string | null;
  date_of_birth: string | null;
  gender: 'male' | 'female' | null;
  preferred_language: string;
  default_address_id: number | null;
  is_profile_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface RegisterPayload {
  full_name: string;
  email: string;
  password: string;
  phone?: string;
  address?: string;
}

export interface SellerBrief {
  id: number;
  full_name: string;
}

export interface Category {
  id: number;
  name: string;
  name_ar: string | null;
  description: string | null;
  parent_id: number | null;
  created_at: string;
}

export interface Product {
  id: number;
  name: string;
  name_ar: string | null;
  slug: string | null;
  description: string | null;
  description_ar: string | null;
  price: number;
  discount_price: number | null;
  image_url: string | null;
  category_id: number;
  category: Category | null;
  seller_id: number | null;
  seller: SellerBrief | null;
  rating_avg: number;
  rating_count: number;
  stock: number;
  is_featured: boolean;
  is_active: boolean;
  product_type: string;
  target_pest: string | null;
  usage_instructions: string | null;
  phi: string | null;
  created_at: string;
  updated_at: string;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  pages: number;
}

export type ProductList = Paginated<Product> & { sort: string };

export interface ProductQuery {
  q?: string;
  category?: number | string;
  category_id?: number;
  min_price?: number;
  max_price?: number;
  in_stock?: boolean;
  sort?: string;
  page?: number;
  page_size?: number;
  seller_id?: number;
  product_type?: string;
}

export interface CategoryFacet {
  id: number;
  name: string;
  name_ar: string | null;
  parent_id: number | null;
  count: number;
}

export interface ProductFacets {
  categories: CategoryFacet[];
  price_min: number;
  price_max: number;
  total: number;
}

export interface PublicStats {
  products: number;
  sellers: number;
  categories: number;
}

export interface CartItem {
  id: number;
  product_id: number;
  product_name: string;
  product_image: string | null;
  price: number;
  discount_price: number | null;
  quantity: number;
  subtotal: number;
}

export interface Cart {
  items: CartItem[];
  total: number;
  count: number;
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface Bouquet {
  id: number;
  name: string;
  flower_types: string;
  colors: string;
  total_quantity: number;
  estimated_price: number;
  notes: string | null;
  reference_image_url: string | null;
  status: string;
  admin_note: string | null;
  admin_replied_at: string | null;
  created_at: string;
}

export interface BouquetAdmin extends Bouquet {
  customer_name: string;
  customer_email: string;
  customer_phone: string | null;
  order_id: number | null;
  order_status: string | null;
}

export interface OrderItem {
  id: number;
  item_name: string;
  item_name_ar: string | null;
  image_url: string | null;
  status: string;
  unit_price: number;
  quantity: number;
  subtotal: number;
  product: Product | null;
  bouquet: Bouquet | null;
}

export interface Order {
  id: number;
  total_amount: number;
  amount_due: number;
  status: string;
  payment_method: string;
  payment_status: string;
  shipping_address: string;
  shipping_governorate: string | null;
  contact_name: string | null;
  contact_phone: string | null;
  notes: string | null;
  items: OrderItem[];
  created_at: string;
}

export interface OrderCreatePayload {
  items: { product_id?: number; quantity: number }[];
  payment_method: string;
  shipping_address: string;
  shipping_governorate?: string;
  contact_name?: string;
  contact_phone?: string;
  notes?: string;
  idempotency_key?: string;
}

export interface OrderCreateResponse {
  order_id: number;
  total: number;
  payment_method: string;
  payment_status: string;
  payment_details: Record<string, unknown> | null;
}

export interface Review {
  id: number;
  rating: number;
  title: string | null;
  body: string | null;
  verified_purchase: boolean;
  author_name: string;
  created_at: string;
  mine: boolean;
}

export interface ReviewList {
  items: Review[];
  count: number;
  average: number;
}

export interface BouquetQuoteLine {
  flower_type: string;
  quantity: number;
  unit_price: number;
  line_total: number;
}

export interface BouquetQuote {
  total: number;
  per_stem: number;
  lines: BouquetQuoteLine[];
}

export interface BouquetFlower {
  id: string;
  name_en: string;
  name_ar: string;
  price: number;
}

export interface BouquetPayload {
  name: string;
  flower_types: string[];
  colors: string[];
  total_quantity: number;
  notes?: string;
  reference_image_url?: string;
  shipping_address: string;
  phone: string;
  payment_method: string;
}

export interface ReferenceUpload {
  url: string;
}

export interface DiagnosisAnswer {
  possible_disease: string;
  possible_disease_ar: string;
  cause: string;
  cause_ar: string;
  treatment: string;
  treatment_ar: string;
  confidence: string;
  disclaimer: string;
  disclaimer_ar: string;
  source: 'model' | 'rules' | 'vision';
  reason: 'no_key' | 'daily_cap' | 'timeout' | 'model_error' | 'photo_unread' | null;
  model: string | null;
  answer: string | null;
  follow_up: string[];
  language: Lang;
  plant: string | null;
  cached: boolean;
  elapsed_ms: number | null;
  photo_read?: boolean;
  product?: DiagnosisProduct | null;
}

export interface DiagnosisProduct {
  id: number;
  name: string;
  name_ar: string | null;
  price: number;
  stock: number;
  image_url: string | null;
  usage: string | null;
}

export interface LowStockProduct {
  id: number;
  name: string;
  name_ar: string | null;
  stock: number;
}

export interface SellerOverview {
  product_count: number;
  live_product_count: number;
  low_stock_count: number;
  low_stock: LowStockProduct[];
  order_count: number;
  open_item_count: number;
  units_sold: number;
  revenue: number;
  low_stock_threshold: number;
}

export interface SellerOrderLine {
  item_id: number;
  order_id: number;
  order_status: string;
  item_status: string;
  created_at: string;
  buyer_name: string;
  buyer_phone: string | null;
  item_name: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
  shipping_address: string;
  notes: string | null;
}

// The admin endpoints return hand-built dicts rather than declared models, so
// these follow what the screens read. A backend response model would let them
// be exact; until then they are the contract by agreement.
export interface KnowledgeField {
  default: string;
  value: string;
  edited: boolean;
}

export interface KnowledgeEntry {
  key: string;
  kind: 'rule' | 'plant';
  label: string;
  label_ar: string;
  keywords: string;
  fields: Record<string, KnowledgeField>;
  edited: boolean;
}

export interface KnowledgeOverview {
  entries: KnowledgeEntry[];
  count: number;
}

export interface ActivityRow {
  id: number;
  actor_id: number | null;
  actor_name: string;
  actor_role: string;
  action: string;
  entity_type: string;
  entity_id: number | null;
  summary: string;
  created_at: string;
}

export interface AdminStats {
  total_orders: number;
  total_revenue: number;
  total_users: number;
  total_products: number;
  pending_orders: number;
}

export interface AnalyticsSummary {
  total_sales: number;
  total_orders: number;
  total_users: number;
  total_products: number;
}

export interface AdminOrderLine {
  item_id: number;
  order_id: number;
  created_at: string;
  buyer_name: string;
  item_name: string;
  quantity: number;
  subtotal: number;
  item_status: string;
  order_status: string;
}

export interface AdminSellerRow {
  id: number;
  full_name: string;
  email: string;
  is_active: boolean;
  product_count: number;
}

export interface SellerApplication {
  id: number;
  status: 'pending' | 'approved' | 'rejected';
  shop_name: string;
  governorate: string;
  phone: string;
  sells: string;
  reason: string | null;
  created_at: string;
  decided_at: string | null;
}

export interface SellerApplicationAdmin extends SellerApplication {
  user_id: number;
  user_name: string;
  user_email: string;
}
