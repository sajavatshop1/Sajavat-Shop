-- Promotions & Analytics tables for Sajavat Admin Backend
CREATE TABLE IF NOT EXISTS public.promo_banners (
  id text PRIMARY KEY,
  title text NOT NULL,
  subtitle text,
  description text,
  desktop_image text,
  mobile_image text,
  cta_text text,
  cta_url text,
  placement text NOT NULL DEFAULT 'homepage_secondary',
  target_category text,
  start_date timestamptz,
  end_date timestamptz,
  is_active boolean NOT NULL DEFAULT true,
  priority integer NOT NULL DEFAULT 10,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.promo_popups (
  id text PRIMARY KEY,
  name text NOT NULL,
  campaign_type text NOT NULL DEFAULT 'welcome',
  heading text NOT NULL,
  description text,
  offer_badge text,
  coupon_code text,
  image_url text,
  cta_text text,
  cta_url text,
  start_date timestamptz,
  end_date timestamptz,
  is_active boolean NOT NULL DEFAULT true,
  priority integer NOT NULL DEFAULT 10,
  targeting_logic text NOT NULL DEFAULT 'AND',
  targeting_rules jsonb NOT NULL DEFAULT '{}'::jsonb,
  frequency_mode text NOT NULL DEFAULT 'once_per_session',
  max_impressions_per_visitor integer NOT NULL DEFAULT 3,
  min_interval_hours integer NOT NULL DEFAULT 24,
  respect_consent boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.promo_events (
  id bigserial PRIMARY KEY,
  campaign_id text NOT NULL,
  campaign_kind text NOT NULL,
  event_type text NOT NULL,
  visitor_id text NOT NULL,
  session_id text,
  page_path text,
  revenue numeric NOT NULL DEFAULT 0,
  order_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_promo_events_campaign ON public.promo_events (campaign_id, event_type, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_promo_events_visitor ON public.promo_events (visitor_id, campaign_id);

CREATE TABLE IF NOT EXISTS public.analytics_events (
  id bigserial PRIMARY KEY,
  event_name text NOT NULL,
  visitor_id text NOT NULL,
  session_id text NOT NULL,
  page_path text,
  page_title text,
  referrer text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  device_type text DEFAULT 'desktop',
  country text,
  city text,
  product_id text,
  product_name text,
  category text,
  revenue numeric NOT NULL DEFAULT 0,
  order_id text,
  engagement_ms integer NOT NULL DEFAULT 0,
  is_new_visitor boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_analytics_events_time_name ON public.analytics_events (created_at DESC, event_name);
CREATE INDEX IF NOT EXISTS idx_analytics_events_session ON public.analytics_events (session_id, event_name);

CREATE TABLE IF NOT EXISTS public.analytics_integrations (
  id text PRIMARY KEY,
  provider text NOT NULL,
  is_connected boolean NOT NULL DEFAULT false,
  google_email text,
  property_id text,
  property_name text,
  access_token text,
  refresh_token text,
  token_expires_at timestamptz,
  last_synced_at timestamptz,
  last_error text,
  cached_snapshot jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.promo_banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promo_popups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promo_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_integrations ENABLE ROW LEVEL SECURITY;
