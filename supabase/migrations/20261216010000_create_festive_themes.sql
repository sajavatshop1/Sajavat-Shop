-- Dynamic Festive Theme Management System
CREATE TABLE IF NOT EXISTS public.festive_themes (
  id text PRIMARY KEY,
  name text NOT NULL,
  slug text NOT NULL,
  is_custom boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT false,
  manual_override boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'inactive',
  priority integer NOT NULL DEFAULT 10,
  recurrence_type text NOT NULL DEFAULT 'lunar',
  start_date timestamptz,
  end_date timestamptz,
  config jsonb NOT NULL DEFAULT '{}'::jsonb,
  draft_config jsonb,
  previous_config jsonb,
  published_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.festive_themes ENABLE ROW LEVEL SECURITY;
