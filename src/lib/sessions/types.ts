/**
 * Shared TypeScript types for Hidden Road Tours session configuration.
 * These map to the `sessions` and `session_date_overrides` tables in Supabase.
 */

export interface SessionConfig {
  id: string;
  name: string;
  slug: string;
  startTime: string; // "HH:MM" format (local Kerala time, Asia/Kolkata)
  endTime: string;   // "HH:MM" format
  capacity: number;
  price: number;
  currency: string;
  active: boolean;
}

/** Raw row shape returned from Supabase `sessions` table */
export interface SessionRow {
  id: string;
  experience_id: string;
  name: string;
  slug: string;
  start_time: string;
  end_time: string;
  capacity: number;
  price: number;
  currency: string;
  active: boolean;
  created_at: string;
  updated_at: string;
}

/** Raw row shape returned from Supabase `session_date_overrides` table */
export interface SessionDateOverrideRow {
  id: string;
  operating_date_id: string;
  session_id: string;
  price_override: number | null;
  capacity_override: number | null;
  start_time_override: string | null;
  end_time_override: string | null;
  status: 'open' | 'closed' | null;
  notes: string | null;
}
