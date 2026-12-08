-- Upgrade promo_banners with studio styling, status, A/B testing, campaign tagging, and version history
ALTER TABLE public.promo_banners
  ADD COLUMN IF NOT EXISTS internal_name text,
  ADD COLUMN IF NOT EXISTS alt_text text,
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'active',
  ADD COLUMN IF NOT EXISTS campaign_tag text,
  ADD COLUMN IF NOT EXISTS ab_group_id text,
  ADD COLUMN IF NOT EXISTS ab_variant_label text,
  ADD COLUMN IF NOT EXISTS ab_traffic_split integer NOT NULL DEFAULT 50,
  ADD COLUMN IF NOT EXISTS style_config jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS version_history jsonb NOT NULL DEFAULT '[]'::jsonb;
