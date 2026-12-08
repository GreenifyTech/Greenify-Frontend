# The database, drawn from the code

> This file belongs beside the system analysis in the project's system repository.
> It sits in the frontend's docs folder only because that is the repository this
> work can currently reach; it is not its home by design.

Generated on 8 December 2026, 20:35 UTC, from backend commit `eda63d2` and
frontend commit `2c4ac1c`, so a printed copy can be checked against the code it
came from. Every table, column and foreign key below is read out of
`app/models/`; re-run the generator rather than editing this by hand.

## Entity diagram

```mermaid
erDiagram
  activity_log {
    INTEGER id PK
    INTEGER actor_id
    VARCHAR actor_name
    VARCHAR actor_role
    VARCHAR action
    VARCHAR entity_type
    INTEGER entity_id
    VARCHAR subject
    VARCHAR detail
    VARCHAR summary
    DATETIME created_at
  }
  ai_consultations {
    INTEGER id PK
    INTEGER user_id
    TEXT symptoms
    TEXT possible_disease
    TEXT cause
    TEXT treatment
    VARCHAR confidence
    TEXT disclaimer
    DATETIME created_at
  }
  ai_knowledge {
    INTEGER id PK
    VARCHAR key
    VARCHAR kind
    TEXT payload
    DATETIME updated_at
    VARCHAR updated_by
  }
  analytics_events {
    INTEGER id PK
    VARCHAR session_id
    VARCHAR event_type
    INTEGER product_id
    INTEGER category_id
    INTEGER user_id
    INTEGER order_id
    BOOLEAN is_sample
    DATETIME created_at
  }
  bouquet_items {
    INTEGER id PK
    INTEGER bouquet_id
    VARCHAR flower_type
    VARCHAR color
    INTEGER quantity
    NUMERIC unit_price
    DATETIME created_at
  }
  bouquets {
    INTEGER id PK
    INTEGER user_id
    VARCHAR name
    VARCHAR flower_types
    VARCHAR colors
    INTEGER total_quantity
    NUMERIC estimated_price
    TEXT notes
    VARCHAR reference_image_url
    VARCHAR status
    TEXT admin_note
    DATETIME admin_replied_at
    DATETIME updated_at
    DATETIME created_at
  }
  cart_items {
    INTEGER id PK
    INTEGER user_id
    INTEGER product_id
    INTEGER quantity
    DATETIME created_at
    DATETIME updated_at
  }
  categories {
    INTEGER id PK
    VARCHAR name
    VARCHAR name_ar
    TEXT description
    INTEGER parent_id
    DATETIME created_at
  }
  diagnostic_logs {
    INTEGER id PK
    TEXT symptoms
    VARCHAR detected_disease
    INTEGER user_id
    DATETIME created_at
  }
  diseases {
    INTEGER id PK
    VARCHAR name
    TEXT symptoms
    VARCHAR cause
    VARCHAR treatment_keywords
    TEXT description
  }
  mail_credentials {
    INTEGER id PK
    VARCHAR sender
    TEXT refresh_token
    DATETIME created_at
    DATETIME updated_at
  }
  mail_setup {
    INTEGER id PK
    VARCHAR state
    DATETIME expires_at
    DATETIME used_at
    DATETIME created_at
  }
  notifications {
    INTEGER id PK
    INTEGER user_id
    BOOLEAN is_for_admin
    VARCHAR title
    VARCHAR message
    BOOLEAN is_read
    DATETIME created_at
  }
  order_items {
    INTEGER id PK
    INTEGER order_id
    INTEGER product_id
    INTEGER bouquet_id
    INTEGER seller_id
    VARCHAR status
    VARCHAR item_name
    VARCHAR item_name_ar
    VARCHAR image_url
    NUMERIC unit_price
    INTEGER quantity
    NUMERIC subtotal
  }
  orders {
    INTEGER id PK
    INTEGER user_id
    NUMERIC total_amount
    VARCHAR status
    VARCHAR payment_method
    VARCHAR payment_status
    TEXT shipping_address
    VARCHAR shipping_governorate
    NUMERIC shipping_fee
    VARCHAR shipping_status
    VARCHAR contact_name
    VARCHAR contact_phone
    VARCHAR idempotency_key
    TEXT notes
    DATETIME created_at
    DATETIME updated_at
  }
  password_reset_codes {
    INTEGER id PK
    INTEGER user_id
    VARCHAR code_hash
    DATETIME expires_at
    INTEGER attempts
    DATETIME used_at
    DATETIME created_at
  }
  payments {
    INTEGER id PK
    INTEGER order_id
    NUMERIC amount
    VARCHAR method
    VARCHAR status
    VARCHAR transaction_ref
    DATETIME created_at
    DATETIME updated_at
  }
  plant_knowledge {
    INTEGER id PK
    VARCHAR common_name
    VARCHAR scientific_name
    VARCHAR classification
    TEXT description
    TEXT medical_benefits
    TEXT care_tips
    TEXT symptoms_handled
    VARCHAR image_url
    DATETIME created_at
  }
  products {
    INTEGER id PK
    INTEGER category_id
    VARCHAR name
    VARCHAR name_ar
    TEXT description
    TEXT description_ar
    INTEGER seller_id
    TEXT search_text
    NUMERIC rating_avg
    INTEGER rating_count
    NUMERIC price
    NUMERIC discount_price
    INTEGER stock
    VARCHAR slug
    BOOLEAN is_featured
    VARCHAR image_url
    VARCHAR image_public_id
    BOOLEAN is_active
    VARCHAR product_type
    VARCHAR plant_slug
    VARCHAR target_pest
    TEXT usage_instructions
    VARCHAR phi
    DATETIME created_at
    DATETIME updated_at
  }
  reviews {
    INTEGER id PK
    INTEGER product_id
    INTEGER user_id
    INTEGER rating
    VARCHAR title
    TEXT body
    BOOLEAN verified_purchase
    DATETIME created_at
  }
  search_logs {
    INTEGER id PK
    VARCHAR query
    VARCHAR source
    INTEGER user_id
    DATETIME created_at
  }
  shop_settings {
    VARCHAR key PK
    TEXT value
    DATETIME updated_at
  }
  support_replies {
    INTEGER id PK
    INTEGER ticket_id
    INTEGER author_id
    VARCHAR author_role
    TEXT body
    DATETIME created_at
  }
  support_tickets {
    INTEGER id PK
    INTEGER user_id
    VARCHAR subject
    VARCHAR category
    TEXT body
    VARCHAR status
    DATETIME created_at
    DATETIME updated_at
    DATETIME closed_at
  }
  user_profiles {
    INTEGER id PK
    INTEGER user_id
    VARCHAR full_name
    VARCHAR phone
    VARCHAR address
    VARCHAR city
    VARCHAR postal_code
    VARCHAR profile_image
    DATE date_of_birth
    VARCHAR gender
    VARCHAR preferred_language
    INTEGER default_address_id
    BOOLEAN is_profile_completed
    DATETIME created_at
    DATETIME updated_at
  }
  users {
    INTEGER id PK
    VARCHAR full_name
    VARCHAR email
    VARCHAR password
    VARCHAR phone
    TEXT address
    VARCHAR role
    BOOLEAN is_admin
    BOOLEAN is_active
    DATETIME created_at
    DATETIME updated_at
  }
  users ||--o{ activity_log : "actor_id"
  users ||--o{ ai_consultations : "user_id"
  bouquets ||--o{ bouquet_items : "bouquet_id"
  users ||--o{ bouquets : "user_id"
  users ||--o{ cart_items : "user_id"
  products ||--o{ cart_items : "product_id"
  users ||--o{ notifications : "user_id"
  orders ||--o{ order_items : "order_id"
  products ||--o{ order_items : "product_id"
  bouquets ||--o{ order_items : "bouquet_id"
  users ||--o{ order_items : "seller_id"
  users ||--o{ orders : "user_id"
  users ||--o{ password_reset_codes : "user_id"
  orders ||--o{ payments : "order_id"
  categories ||--o{ products : "category_id"
  users ||--o{ products : "seller_id"
  products ||--o{ reviews : "product_id"
  users ||--o{ reviews : "user_id"
  support_tickets ||--o{ support_replies : "ticket_id"
  users ||--o{ support_replies : "author_id"
  users ||--o{ support_tickets : "user_id"
  users ||--o{ user_profiles : "user_id"
```

## Tables

| table | columns | foreign keys |
| --- | --- | --- |
| `activity_log` | 11 | actor_id → users |
| `ai_consultations` | 9 | user_id → users |
| `ai_knowledge` | 6 | — |
| `analytics_events` | 9 | — |
| `bouquet_items` | 7 | bouquet_id → bouquets |
| `bouquets` | 14 | user_id → users |
| `cart_items` | 6 | user_id → users, product_id → products |
| `categories` | 6 | — |
| `diagnostic_logs` | 5 | — |
| `diseases` | 6 | — |
| `mail_credentials` | 5 | — |
| `mail_setup` | 5 | — |
| `notifications` | 7 | user_id → users |
| `order_items` | 12 | order_id → orders, product_id → products, bouquet_id → bouquets, seller_id → users |
| `orders` | 16 | user_id → users |
| `password_reset_codes` | 7 | user_id → users |
| `payments` | 8 | order_id → orders |
| `plant_knowledge` | 10 | — |
| `products` | 25 | category_id → categories, seller_id → users |
| `reviews` | 8 | product_id → products, user_id → users |
| `search_logs` | 5 | — |
| `shop_settings` | 3 | — |
| `support_replies` | 6 | ticket_id → support_tickets, author_id → users |
| `support_tickets` | 9 | user_id → users |
| `user_profiles` | 15 | user_id → users |
| `users` | 11 | — |

## What the schema itself refuses

Constraints are the promises the database keeps even when the code forgets. Each row below is a real constraint read out of the models.

| table | constraint |
| --- | --- |
| `bouquet_items` | unique: bouquet_id, flower_type, color |
| `bouquets` | check: `status IN ('ordered','in_review','accepted','declined','ready')` |
| `cart_items` | unique: user_id, product_id |
| `order_items` | check: `quantity >= 1` |
| `order_items` | check: `status IN ('pending','confirmed','processing','shipped','delivered','cancelled')` |
| `order_items` | check: `subtotal >= 0` |
| `order_items` | check: `unit_price >= 0` |
| `orders` | check: `status IN ('pending','confirmed','processing','shipped','delivered','cancelled')` |
| `orders` | check: `payment_status IN ('unpaid','pending','paid','failed','rejected')` |
| `orders` | check: `total_amount >= 0` |
| `products` | check: `rating_avg >= 0 AND rating_avg <= 5` |
| `products` | check: `discount_price IS NULL OR discount_price >= 0` |
| `products` | check: `product_type IN ('PLANT','SUPPLY','MEDICINE')` |
| `products` | check: `rating_count >= 0` |
| `products` | check: `stock >= 0` |
| `products` | check: `price >= 0` |
| `products` | check: `discount_price IS NULL OR discount_price <= price` |
| `reviews` | check: `rating >= 1 AND rating <= 5` |
| `reviews` | unique: product_id, user_id |
| `support_replies` | check: `author_role IN ('customer','admin')` |
| `support_tickets` | check: `category IN ('order','plant','account','payment','other')` |
| `support_tickets` | check: `status IN ('open','in_progress','resolved','closed')` |
