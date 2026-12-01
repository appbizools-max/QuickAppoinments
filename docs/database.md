# Database Architecture

PostgreSQL 16 + PostGIS 3.4 database design for the Service Appointment Booking Platform, managed with Prisma ORM (`apps/api/prisma/schema.prisma`) plus a hand-written SQL migration (`apps/api/prisma/migrations/0002_postgis_constraints_views_triggers/migration.sql`) for spatial, full-text, and exclusion-constraint features.

## Extensions

- `postgis` — `geography(Point, 4326)` columns and `ST_DWithin` / `ST_Distance` spatial queries
- `pg_trgm` — Trigram similarity (`gin_trgm_ops`) for fuzzy branch name and category keyword search
- `btree_gist` — Enables `uuid` equality (`=`) inside GiST exclusion constraints
- `pgcrypto` — Cryptographic helpers

## Entity Relationship Diagram

```mermaid
erDiagram
  users ||--o{ user_roles : has
  users ||--o{ refresh_tokens : has
  users ||--o{ device_tokens : has
  users ||--o{ user_saved_locations : saves
  users ||--o| vendors : owns
  users ||--o{ appointments : books
  users ||--o{ reviews : writes
  users ||--o{ notifications : receives

  states ||--o{ cities : contains
  cities ||--o{ districts : contains
  districts ||--o{ pincodes : contains
  pincodes ||--o{ branches : locates

  categories ||--o{ categories : parent_of
  categories ||--o{ category_keywords : has
  categories ||--o{ services : categorizes

  vendors ||--o{ vendor_documents : submits
  vendors ||--o{ branches : operates
  vendors ||--o{ subscriptions : subscribes
  vendors ||--o{ payments : pays
  vendors ||--o{ usage_counters : tracks

  branches ||--o{ branch_images : displays
  branches ||--o{ branch_hours : schedules
  branches ||--o{ branch_holidays : closes
  branches ||--o{ staff : employs
  branches ||--o{ services : offers
  branches ||--o{ appointments : hosts
  branches ||--o{ reviews : receives

  staff ||--o{ staff_schedules : works
  staff ||--o{ staff_time_off : takes
  staff ||--o{ staff_services : performs
  services ||--o{ staff_services : assigned_to
  services ||--o{ appointments : booked_for
  staff ||--o{ appointments : assigned_to

  appointments ||--o{ appointment_status_history : logs
  appointments ||--o| reviews : reviewed_by
  reviews ||--o| review_replies : replied_by
  reviews ||--o{ review_reports : reported_by

  plans ||--o{ plan_prices : priced_by
  plans ||--o{ plan_features : configures
  feature_definitions ||--o{ plan_features : defines
  plans ||--o{ subscriptions : selected_in
  plan_prices ||--o{ subscriptions : locked_at
  subscriptions ||--o{ subscription_events : audits
  subscriptions ||--o{ payments : billed_for
  payments ||--o| invoices : generates
```

## Table Descriptions

### Auth & Users
- `users`: Core account keyed by E.164 `phone` (one account per mobile number). Admins also have `email` and `password_hash`. Soft-deleted via `deleted_at`.
- `user_roles`: Many-to-many role assignments (`CUSTOMER`, `VENDOR`, `ADMIN`, `SUPER_ADMIN`) with `granted_by` and `granted_at`.
- `otp_requests`: Hashed OTP codes with `purpose`, `expires_at`, `attempts`, `consumed_at`, and `ip_address` for rate limiting and audit.
- `refresh_tokens`: Rotating refresh token hashes per device with `revoked_at`.
- `device_tokens`: FCM push tokens per user/platform.
- `user_saved_locations`: User-saved addresses linked to `pincode_id` and PostGIS `point geography(Point, 4326)`.

### Locations (Admin-Controlled)
- `states`, `cities`, `districts`, `pincodes`: Hierarchical Indian location catalog with `is_active` flags at every level, plus PostGIS `center` (`cities`) and `centroid` (`pincodes`).
- `location_requests`: Logs "service not available here" events (`query_text`, `lat`, `lng`, `count`) to surface demand in unserved areas.

### Categories & Search
- `categories`: Self-referencing service category tree (`parent_id`, `slug`, `sort_order`).
- `category_keywords`: Multilingual search synonyms (e.g., `"haircut"` -> Salon) with a GIN trigram index.
- `search_logs`: Tracks customer search queries, pincode, and result count.

### Vendors & Branches
- `vendors`: Business profile (`user_id` unique) with admin approval workflow (`status`, `reviewed_by`, `rejection_reason`, `suspended_reason`, `deleted_at`).
- `vendor_documents`: KYC/business documents (`GST`, `PAN`, `AADHAAR`, `SHOP_LICENSE`, `OTHER`).
- `branches`: Physical vendor locations with address, `pincode_id`, `city_id`, PostGIS `location geography(Point, 4326)`, `search_vector tsvector`, cached `avg_rating`/`review_count`, `is_verified_badge`, and `deleted_at`.
- `branch_images`, `branch_hours` (supports multiple intervals per day for lunch breaks), `branch_holidays`.

### Staff & Services
- `staff`: Branch staff members (`deleted_at`).
- `staff_schedules`: Weekly working hours per staff member.
- `staff_time_off`: Timestamp-range leaves/blocks.
- `services`: Branch service catalog with `duration_minutes` and `price_paise` (integer paise, `INR`, `deleted_at`).
- `staff_services`: Join table mapping which staff can perform which services.

### Appointments
- `appointments`: Booking records with human-readable `booking_code`, snapshot `price_paise` and `duration_minutes`, `counted_in_period` (`YYYY-MM`), and cancellation metadata.
- `appointment_status_history`: Immutable status transition log.
- `usage_counters`: Monthly appointment count per `(vendor_id, period)` used for plan limit enforcement.

### Plans, Pricing, Subscriptions & Payments
- `plans`: `BASIC`, `STANDARD`, `PREMIUM` metadata and `trial_days`.
- `plan_prices`: Versioned pricing in paise (`MONTHLY` / `YEARLY`) with `valid_from` / `valid_to` so existing subscribers keep their locked price.
- `feature_definitions` & `plan_features`: Database-driven feature limits (`max_appointments_per_month`, `max_branches`, `sms_reminders`, `whatsapp_reminders`, `search_boost`, `verified_badge`, `support_level`), using `-1` for unlimited.
- `subscriptions`: Vendor subscription state (`TRIALING`, `ACTIVE`, `PAST_DUE`, `CANCELLED`, `EXPIRED`) with `price_paise_locked`.
- `subscription_events`: JSONB audit trail of upgrades, downgrades, and trial transitions.
- `payments`, `invoices`, `webhook_events`: Razorpay order/payment tracking, sequential GST invoices, and idempotent webhook event log.

### Reviews, Notifications, Config & Audit
- `reviews`, `review_replies`, `review_reports`: One review per completed appointment, vendor reply, and moderation reports.
- `notifications`, `notification_logs`: In-app notification inbox and external delivery/cost logs (`PUSH`, `SMS`, `WHATSAPP`, `EMAIL`, `IN_APP`) with `cost_paise`.
- `ranking_config`, `app_settings`, `audit_logs`: Search ranking weights, runtime settings, and admin audit trail.

## Indexes, Constraints, Views & Triggers (Raw SQL Migration)

| Object | Table / Scope | Purpose |
| :--- | :--- | :--- |
| `idx_branches_location_gist` | `branches(location)` | GIST spatial index for `ST_DWithin` radius queries |
| `idx_cities_center_gist`, `idx_pincodes_centroid_gist`, `idx_user_saved_locations_point_gist` | `cities`, `pincodes`, `user_saved_locations` | GIST spatial indexes |
| `idx_branches_search_vector_gin` | `branches(search_vector)` | GIN full-text search index |
| `idx_branches_name_trgm_gin`, `idx_category_keywords_keyword_trgm_gin` | `branches`, `category_keywords` | GIN trigram indexes for fuzzy matching |
| `uq_subscriptions_one_current_per_vendor` | `subscriptions(vendor_id)` | Partial unique index (`status IN ('TRIALING', 'ACTIVE')`) |
| `chk_appointments_end_after_start` | `appointments` | `CHECK (end_at > start_at)` |
| `excl_appointments_staff_no_overlap` | `appointments` | `EXCLUDE USING gist (staff_id WITH =, tstzrange(start_at, end_at, '[)') WITH &&) WHERE (staff_id IS NOT NULL AND status IN ('PENDING', 'CONFIRMED'))` |
| `chk_reviews_rating_range` | `reviews` | `CHECK (rating BETWEEN 1 AND 5)` |
| `serviceable_pincodes` | View | Pincodes where `state`, `city`, `district`, and `pincode` are all `is_active = TRUE` |
| `vendor_current_plan` | View | Current `plan_code` and `features` (`jsonb`) per vendor (defaults to `BASIC`) |
| `trg_*_set_updated_at` | All tables with `updated_at` | Automatically updates `updated_at = NOW()` on `UPDATE` |
| `trg_reviews_refresh_branch_rating` | `reviews` | Recomputes `branches.avg_rating` and `branches.review_count` for `VISIBLE` reviews |
| `trg_*_refresh_search_vector` | `branches`, `services`, `category_keywords` | Keeps `branches.search_vector` weighted (`A` branch, `B` services, `C` keywords) |

## Database-Enforced vs Application-Enforced Rules

- **Database-enforced**:
  - Referential integrity and cascade/restrict policies
  - Non-overlapping staff appointments (`excl_appointments_staff_no_overlap`)
  - Valid appointment time windows (`end_at > start_at`)
  - Valid review ratings (`1..5`) and one review per appointment (`appointment_id` unique)
  - At most one `TRIALING` or `ACTIVE` subscription per vendor
  - Serviceability definition (`serviceable_pincodes` view)
  - Automatic `updated_at`, `avg_rating`, `review_count`, and `search_vector` sync
- **Application-enforced**:
  - OTP generation, expiry, and attempt rate limiting
  - Subscription plan quota checks (`usage_counters` vs `vendor_current_plan.features`)
  - Booking slot generation against `branch_hours`, `branch_holidays`, `staff_schedules`, and `staff_time_off`
  - Razorpay signature verification and subscription lifecycle transitions
  - Role-based authorization (`CUSTOMER`, `VENDOR`, `ADMIN`, `SUPER_ADMIN`)

## Spatial Query & Verification

Querying branches within 5 km of a customer GPS point (`77.5946, 12.9716` in Bengaluru) uses `idx_branches_location_gist`:

```sql
EXPLAIN
SELECT b.id, b.name
FROM branches b
WHERE ST_DWithin(b.location, ST_SetSRID(ST_MakePoint(77.5946, 12.9716), 4326)::geography, 5000);
```

Observed `EXPLAIN` output on PostgreSQL 18 + PostGIS:

```text
Index Scan using idx_branches_location_gist on branches b  (cost=0.26..20.78 rows=1 width=334)
  Index Cond: (location && _st_expand('0101000020E6100000E78C28ED0D6653405396218E75F12940'::geography, '5000'::double precision))
  Filter: st_dwithin(location, '0101000020E6100000E78C28ED0D6653405396218E75F12940'::geography, '5000'::double precision, true)
```
