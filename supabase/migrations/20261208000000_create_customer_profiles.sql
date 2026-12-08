-- Persist customer session state (wishlist, cart, recently viewed, addresses, and PCI-safe payment preferences)
CREATE TABLE IF NOT EXISTS public.customer_profiles (
  email text PRIMARY KEY,
  id text NOT NULL,
  name text,
  phone text,
  avatar text,
  auth_provider text,
  wishlist jsonb NOT NULL DEFAULT '[]'::jsonb,
  cart jsonb NOT NULL DEFAULT '[]'::jsonb,
  recently_viewed jsonb NOT NULL DEFAULT '[]'::jsonb,
  default_address jsonb,
  saved_addresses jsonb NOT NULL DEFAULT '[]'::jsonb,
  saved_payment_preference jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.customer_profiles ENABLE ROW LEVEL SECURITY;
