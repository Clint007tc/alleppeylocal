import { createClient } from '@supabase/supabase-js';

/**
 * Public Supabase client — uses only the anon key, reads NO cookies,
 * NO auth session, NO x-sb-token. Always runs as the `anon` role.
 *
 * Use this for public storefront pages (/shop, /shop/[slug]) so they
 * never accidentally inherit an authenticated admin session.
 */
export function createPublicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    }
  );
}
