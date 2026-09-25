/**
 * Server-side session data access layer for Hidden Road Tours.
 *
 * This is the single source of truth for reading session configuration
 * from Supabase. All public pages must use these functions — never
 * hard-code prices, times, or capacities in components.
 *
 * Effective config logic:
 *   IF a valid date/session override exists → use override value
 *   OTHERWISE → use session default
 */

import { createClient } from '@/lib/supabase/server';
import type { SessionConfig, SessionRow, SessionDateOverrideRow } from './types';

// Re-export formatters for convenience (server-side callers)
export { formatTime, formatPrice } from './formatters';

/** Convert a raw Supabase session row to the shared SessionConfig type */
function rowToConfig(row: SessionRow): SessionConfig {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    startTime: row.start_time,
    endTime: row.end_time,
    capacity: row.capacity,
    price: Number(row.price),
    currency: row.currency,
    active: row.active,
  };
}

/**
 * Apply a date-specific override on top of a session default.
 * Only non-null override fields replace the default.
 */
function applyOverride(
  base: SessionConfig,
  override: SessionDateOverrideRow
): SessionConfig {
  return {
    ...base,
    startTime: override.start_time_override ?? base.startTime,
    endTime: override.end_time_override ?? base.endTime,
    capacity: override.capacity_override ?? base.capacity,
    price: override.price_override !== null ? Number(override.price_override) : base.price,
    // If override status is 'closed', mark session inactive
    active: override.status === 'closed' ? false : base.active,
  };
}

/**
 * Fetch all active sessions from Supabase.
 * Returns null if the query fails (do NOT fall back to hard-coded values).
 *
 * Next.js revalidation: 60 seconds — admin changes reflect within 1 minute
 * without requiring a redeploy.
 */
export async function getActiveSessions(): Promise<SessionConfig[] | null> {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from('sessions')
      .select('*')
      .eq('active', true)
      .order('start_time', { ascending: true });

    if (error) {
      console.error('[sessionService] getActiveSessions error:', error.message);
      return null;
    }

    return (data as SessionRow[]).map(rowToConfig);
  } catch (err) {
    console.error('[sessionService] getActiveSessions unexpected error:', err);
    return null;
  }
}

/**
 * Fetch a single session by slug.
 * Returns null if not found or on error.
 */
export async function getSessionBySlug(slug: string): Promise<SessionConfig | null> {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from('sessions')
      .select('*')
      .eq('slug', slug)
      .maybeSingle();

    if (error) {
      console.error('[sessionService] getSessionBySlug error:', error.message);
      return null;
    }

    if (!data) return null;

    return rowToConfig(data as SessionRow);
  } catch (err) {
    console.error('[sessionService] getSessionBySlug unexpected error:', err);
    return null;
  }
}

/**
 * Fetch the effective session configuration for a specific date.
 * Applies any date-specific overrides on top of the session defaults.
 *
 * @param sessionSlug - e.g. "morning" or "evening" * @param date        - ISO date string"YYYY-MM-DD" (optional; omit for default config)
 */
export async function getEffectiveSessionConfig(
  sessionSlug: string,
  date?: string
): Promise<SessionConfig | null> {
  try {
    const supabase = await createClient();

    // 1. Fetch the base session
    const { data: sessionData, error: sessionError } = await supabase
      .from('sessions')
      .select('*')
      .eq('slug', sessionSlug)
      .maybeSingle();

    if (sessionError) {
      console.error('[sessionService] getEffectiveSessionConfig session error:', sessionError.message);
      return null;
    }

    if (!sessionData) return null;

    const baseConfig = rowToConfig(sessionData as SessionRow);

    // 2. If no date requested, return base config
    if (!date) return baseConfig;

    // 3. Look up the operating_date record
    const { data: opDate, error: opDateError } = await supabase
      .from('operating_dates')
      .select('id')
      .eq('operating_date', date)
      .maybeSingle();

    if (opDateError) {
      console.error('[sessionService] getEffectiveSessionConfig operating_date error:', opDateError.message);
      return baseConfig;
    }

    if (!opDate) return baseConfig;

    // 4. Look up any override for this date + session
    const { data: override, error: overrideError } = await supabase
      .from('session_date_overrides')
      .select('*')
      .eq('operating_date_id', opDate.id)
      .eq('session_id', baseConfig.id)
      .maybeSingle();

    if (overrideError) {
      console.error('[sessionService] getEffectiveSessionConfig override error:', overrideError.message);
      return baseConfig;
    }

    if (!override) return baseConfig;

    return applyOverride(baseConfig, override as SessionDateOverrideRow);
  } catch (err) {
    console.error('[sessionService] getEffectiveSessionConfig unexpected error:', err);
    return null;
  }
}
