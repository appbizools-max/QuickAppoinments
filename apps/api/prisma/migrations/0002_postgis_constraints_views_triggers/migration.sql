-- ============================================================================
-- 0002_postgis_constraints_views_triggers
-- Hand-written SQL migration for PostgreSQL extensions, PostGIS columns,
-- spatial/full-text/trigram indexes, check & exclusion constraints,
-- derived views, and maintenance triggers.
-- ============================================================================

-- 1. REQUIRED EXTENSIONS
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS btree_gist;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 2. POSTGIS GEOGRAPHY COLUMNS & TSVECTOR COLUMN
ALTER TABLE user_saved_locations
  ADD COLUMN IF NOT EXISTS point geography(Point, 4326);

ALTER TABLE cities
  ADD COLUMN IF NOT EXISTS center geography(Point, 4326);

ALTER TABLE pincodes
  ADD COLUMN IF NOT EXISTS centroid geography(Point, 4326);

ALTER TABLE branches
  ADD COLUMN IF NOT EXISTS location geography(Point, 4326),
  ADD COLUMN IF NOT EXISTS search_vector tsvector;

-- 3. SPATIAL, FULL-TEXT, TRIGRAM & PARTIAL UNIQUE INDEXES
CREATE INDEX IF NOT EXISTS idx_user_saved_locations_point_gist
  ON user_saved_locations USING GIST (point);

CREATE INDEX IF NOT EXISTS idx_cities_center_gist
  ON cities USING GIST (center);

CREATE INDEX IF NOT EXISTS idx_pincodes_centroid_gist
  ON pincodes USING GIST (centroid);

CREATE INDEX IF NOT EXISTS idx_branches_location_gist
  ON branches USING GIST (location);

CREATE INDEX IF NOT EXISTS idx_branches_search_vector_gin
  ON branches USING GIN (search_vector);

CREATE INDEX IF NOT EXISTS idx_branches_name_trgm_gin
  ON branches USING GIN (name gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_category_keywords_keyword_trgm_gin
  ON category_keywords USING GIN (keyword gin_trgm_ops);

-- Enforce at most one current (TRIALING or ACTIVE) subscription per vendor.
CREATE UNIQUE INDEX IF NOT EXISTS uq_subscriptions_one_current_per_vendor
  ON subscriptions (vendor_id)
  WHERE status IN ('TRIALING', 'ACTIVE');

-- 4. CHECK & EXCLUSION CONSTRAINTS
ALTER TABLE appointments
  ADD CONSTRAINT chk_appointments_end_after_start
  CHECK (end_at > start_at);

-- Prevent double-booking the same staff member for overlapping PENDING/CONFIRMED slots.
ALTER TABLE appointments
  ADD CONSTRAINT excl_appointments_staff_no_overlap
  EXCLUDE USING gist (
    staff_id WITH =,
    tstzrange(start_at, end_at, '[)') WITH &&
  )
  WHERE (staff_id IS NOT NULL AND status IN ('PENDING', 'CONFIRMED'));

ALTER TABLE reviews
  ADD CONSTRAINT chk_reviews_rating_range
  CHECK (rating BETWEEN 1 AND 5);

-- 5. DERIVED VIEWS
-- A pincode is serviceable only when its state, city, district, and pincode are all active.
CREATE OR REPLACE VIEW serviceable_pincodes AS
SELECT
  p.id AS pincode_id,
  p.code AS pincode,
  p.centroid,
  d.id AS district_id,
  d.name AS district_name,
  c.id AS city_id,
  c.name AS city_name,
  c.slug AS city_slug,
  s.id AS state_id,
  s.name AS state_name,
  s.code AS state_code
FROM pincodes p
JOIN districts d ON d.id = p.district_id
JOIN cities c ON c.id = d.city_id
JOIN states s ON s.id = c.state_id
WHERE p.is_active = TRUE
  AND d.is_active = TRUE
  AND c.is_active = TRUE
  AND s.is_active = TRUE;

-- Current active/trialing plan and aggregated features (jsonb) per vendor.
CREATE OR REPLACE VIEW vendor_current_plan AS
SELECT
  v.id AS vendor_id,
  COALESCE(p.code, 'BASIC') AS plan_code,
  s.id AS subscription_id,
  s.status AS subscription_status,
  COALESCE(
    (
      SELECT jsonb_object_agg(pf.feature_key, pf.value)
      FROM plan_features pf
      WHERE pf.plan_id = COALESCE(s.plan_id, basic_plan.id)
    ),
    '{}'::jsonb
  ) AS features
FROM vendors v
LEFT JOIN subscriptions s
  ON s.vendor_id = v.id
  AND s.status IN ('TRIALING', 'ACTIVE')
LEFT JOIN plans p
  ON p.id = s.plan_id
LEFT JOIN plans basic_plan
  ON basic_plan.code = 'BASIC';

-- 6. TRIGGERS
-- 6a. Generic updated_at maintenance trigger.
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOR tbl IN
    SELECT table_name
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND column_name = 'updated_at'
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_set_updated_at ON %I;', tbl, tbl);
    EXECUTE format(
      'CREATE TRIGGER trg_%I_set_updated_at BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION set_updated_at();',
      tbl,
      tbl
    );
  END LOOP;
END;
$$;

-- 6b. Keep branches.avg_rating and branches.review_count updated when reviews change.
CREATE OR REPLACE FUNCTION recompute_branch_rating(target_branch_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE branches b
  SET
    avg_rating = COALESCE(sub.avg_rating, 0),
    review_count = COALESCE(sub.review_count, 0)
  FROM (
    SELECT
      ROUND(AVG(r.rating)::numeric, 2) AS avg_rating,
      COUNT(*)::int AS review_count
    FROM reviews r
    WHERE r.branch_id = target_branch_id
      AND r.status = 'VISIBLE'
  ) sub
  WHERE b.id = target_branch_id;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION trg_reviews_rating_sync()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    PERFORM recompute_branch_rating(OLD.branch_id);
    RETURN OLD;
  ELSIF TG_OP = 'UPDATE' AND OLD.branch_id IS DISTINCT FROM NEW.branch_id THEN
    PERFORM recompute_branch_rating(OLD.branch_id);
    PERFORM recompute_branch_rating(NEW.branch_id);
    RETURN NEW;
  ELSE
    PERFORM recompute_branch_rating(NEW.branch_id);
    RETURN NEW;
  END IF;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_reviews_refresh_branch_rating ON reviews;
CREATE TRIGGER trg_reviews_refresh_branch_rating
AFTER INSERT OR UPDATE OR DELETE ON reviews
FOR EACH ROW
EXECUTE FUNCTION trg_reviews_rating_sync();

-- 6c. Keep branches.search_vector updated when a branch, its services, or category keywords change.
CREATE OR REPLACE FUNCTION compute_branch_search_vector(target_branch_id UUID)
RETURNS tsvector AS $$
DECLARE
  branch_text TEXT;
  services_text TEXT;
  keywords_text TEXT;
BEGIN
  SELECT
    COALESCE(b.name, '') || ' ' ||
    COALESCE(b.address_line1, '') || ' ' ||
    COALESCE(b.landmark, '')
  INTO branch_text
  FROM branches b
  WHERE b.id = target_branch_id;

  SELECT COALESCE(string_agg(s.name || ' ' || COALESCE(s.description, '') || ' ' || c.name, ' '), '')
  INTO services_text
  FROM services s
  JOIN categories c ON c.id = s.category_id
  WHERE s.branch_id = target_branch_id
    AND s.is_active = TRUE
    AND s.deleted_at IS NULL;

  SELECT COALESCE(string_agg(ck.keyword, ' '), '')
  INTO keywords_text
  FROM services s
  JOIN category_keywords ck ON ck.category_id = s.category_id
  WHERE s.branch_id = target_branch_id
    AND s.is_active = TRUE
    AND s.deleted_at IS NULL;

  RETURN
    setweight(to_tsvector('english', COALESCE(branch_text, '')), 'A') ||
    setweight(to_tsvector('english', COALESCE(services_text, '')), 'B') ||
    setweight(to_tsvector('english', COALESCE(keywords_text, '')), 'C');
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION trg_branches_search_vector_before()
RETURNS TRIGGER AS $$
DECLARE
  branch_text TEXT;
  services_text TEXT;
  keywords_text TEXT;
BEGIN
  branch_text := COALESCE(NEW.name, '') || ' ' ||
                 COALESCE(NEW.address_line1, '') || ' ' ||
                 COALESCE(NEW.landmark, '');

  IF TG_OP = 'INSERT' THEN
    NEW.search_vector := setweight(to_tsvector('english', branch_text), 'A');
    RETURN NEW;
  END IF;

  SELECT COALESCE(string_agg(s.name || ' ' || COALESCE(s.description, '') || ' ' || c.name, ' '), '')
  INTO services_text
  FROM services s
  JOIN categories c ON c.id = s.category_id
  WHERE s.branch_id = NEW.id
    AND s.is_active = TRUE
    AND s.deleted_at IS NULL;

  SELECT COALESCE(string_agg(ck.keyword, ' '), '')
  INTO keywords_text
  FROM services s
  JOIN category_keywords ck ON ck.category_id = s.category_id
  WHERE s.branch_id = NEW.id
    AND s.is_active = TRUE
    AND s.deleted_at IS NULL;

  NEW.search_vector :=
    setweight(to_tsvector('english', branch_text), 'A') ||
    setweight(to_tsvector('english', COALESCE(services_text, '')), 'B') ||
    setweight(to_tsvector('english', COALESCE(keywords_text, '')), 'C');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_branches_refresh_search_vector ON branches;
CREATE TRIGGER trg_branches_refresh_search_vector
BEFORE INSERT OR UPDATE OF name, address_line1, landmark ON branches
FOR EACH ROW
EXECUTE FUNCTION trg_branches_search_vector_before();

CREATE OR REPLACE FUNCTION trg_services_search_vector_after()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    UPDATE branches SET search_vector = compute_branch_search_vector(OLD.branch_id) WHERE id = OLD.branch_id;
    RETURN OLD;
  ELSE
    UPDATE branches SET search_vector = compute_branch_search_vector(NEW.branch_id) WHERE id = NEW.branch_id;
    RETURN NEW;
  END IF;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_services_refresh_branch_search_vector ON services;
CREATE TRIGGER trg_services_refresh_branch_search_vector
AFTER INSERT OR UPDATE OR DELETE ON services
FOR EACH ROW
EXECUTE FUNCTION trg_services_search_vector_after();

CREATE OR REPLACE FUNCTION trg_category_keywords_search_vector_after()
RETURNS TRIGGER AS $$
DECLARE
  target_cat_id UUID;
BEGIN
  target_cat_id := CASE WHEN TG_OP = 'DELETE' THEN OLD.category_id ELSE NEW.category_id END;
  UPDATE branches b
  SET search_vector = compute_branch_search_vector(b.id)
  WHERE EXISTS (
    SELECT 1 FROM services s
    WHERE s.branch_id = b.id
      AND s.category_id = target_cat_id
      AND s.is_active = TRUE
      AND s.deleted_at IS NULL
  );
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_category_keywords_refresh_branch_search_vector ON category_keywords;
CREATE TRIGGER trg_category_keywords_refresh_branch_search_vector
AFTER INSERT OR UPDATE OR DELETE ON category_keywords
FOR EACH ROW
EXECUTE FUNCTION trg_category_keywords_search_vector_after();
