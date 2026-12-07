import { createClient as createSupabaseClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = (
  process.env.SUPABASE_URL ||
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  process.env.VITE_SUPABASE_URL ||
  ''
).trim();

const supabasePublishableKey = (
  process.env.SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  process.env.SUPABASE_ANON_KEY ||
  ''
).trim();

function isValidAdminKey(key: string): boolean {
  if (!key) return false;
  if (key === supabasePublishableKey) return false;
  if (key.startsWith('sb_publishable_')) return false;
  if (key.startsWith('sb_secret_')) return !key.includes('•');
  // Legacy JWT format: ensure it is not an anon role token
  if (key.startsWith('eyJ')) {
    try {
      const payload = JSON.parse(Buffer.from(key.split('.')[1] || '', 'base64url').toString('utf8'));
      if (payload?.role === 'anon') return false;
      return payload?.role === 'service_role' || Boolean(payload?.role);
    } catch {
      return false;
    }
  }
  return true;
}

const candidateKeys = [
  (process.env.SUPABASE_SECRET_KEY || '').trim(),
  (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim()
];

const supabaseServiceKey = candidateKeys.find(isValidAdminKey) || '';

/**
 * Public read client (respects Row-Level Security).
 */
export function createClient(): SupabaseClient {
  if (!supabaseUrl || !supabasePublishableKey) {
    throw new Error('Missing SUPABASE_URL or SUPABASE_PUBLISHABLE_KEY in environment.');
  }
  return createSupabaseClient(supabaseUrl, supabasePublishableKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
}

/**
 * Server-side admin client (uses SUPABASE_SECRET_KEY or SUPABASE_SERVICE_ROLE_KEY when valid).
 * Never import or expose this in browser code.
 */
export function createAdminClient(): SupabaseClient | null {
  if (!supabaseUrl || !supabaseServiceKey) {
    return null;
  }
  return createSupabaseClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
}

export function getSupabaseStatus() {
  const keyType = !supabaseServiceKey
    ? candidateKeys.some(Boolean)
      ? 'invalid_or_publishable_key'
      : 'missing'
    : supabaseServiceKey.startsWith('sb_secret_')
    ? 'sb_secret'
    : 'service_role_jwt';

  return {
    configured: Boolean(supabaseUrl && supabasePublishableKey),
    hasServiceRole: Boolean(supabaseUrl && supabaseServiceKey),
    keyType,
    url: supabaseUrl || null
  };
}
