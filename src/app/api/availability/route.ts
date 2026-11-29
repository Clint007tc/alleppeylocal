import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get('date');
  const session = searchParams.get('session');
  const startDate = searchParams.get('start_date');
  const endDate = searchParams.get('end_date');

  try {
    const supabase = await createClient();

    // Range query: /api/availability?start_date=YYYY-MM-DD&end_date=YYYY-MM-DD
    if (startDate && endDate) {
      const { data, error } = await supabase.rpc('get_availability_range', {
        p_start_date: startDate,
        p_end_date: endDate,
      });

      if (error) {
        console.error('[availability API] range error:', error.message);
        return NextResponse.json(
          { error: 'server_error', message: 'Failed to fetch availability' },
          { status: 500 }
        );
      }

      return NextResponse.json(data, {
        headers: { 'Cache-Control': 'no-store' },
      });
    }

    // Single date + session query: /api/availability?date=YYYY-MM-DD&session=morning
    if (!date || !session) {
      return NextResponse.json(
        { error: 'invalid_params', message: 'Provide date and session, or start_date and end_date' },
        { status: 400 }
      );
    }

    // Validate date format
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json(
        { error: 'invalid_date', message: 'Date must be in YYYY-MM-DD format' },
        { status: 400 }
      );
    }

    const { data, error } = await supabase.rpc('get_availability', {
      p_date: date,
      p_session_slug: session,
    });

    if (error) {
      console.error('[availability API] single error:', error.message);
      return NextResponse.json(
        { error: 'server_error', message: 'Failed to fetch availability' },
        { status: 500 }
      );
    }

    // If the RPC returned an error object, pass it through with appropriate status
    if (data && data.error) {
      const statusMap: Record<string, number> = {
        past_date: 400,
        session_not_found: 404,
        session_inactive: 404,
        no_operating_date: 404,
        date_closed: 404,
        session_date_closed: 404,
      };
      const status = statusMap[data.error] ?? 400;
      return NextResponse.json(data, {
        status,
        headers: { 'Cache-Control': 'no-store' },
      });
    }

    return NextResponse.json(data, {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (err) {
    console.error('[availability API] unexpected error:', err);
    return NextResponse.json(
      { error: 'server_error', message: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}
