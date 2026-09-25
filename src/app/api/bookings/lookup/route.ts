import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const ref = searchParams.get('ref');
  const email = searchParams.get('email');

  if (!ref || !email) {
    return NextResponse.json(
      { error: 'invalid_params', message: 'Both booking reference and email are required' },
      { status: 400 }
    );
  }

  try {
    const supabase = await createClient();

    const { data, error } = await supabase.rpc('lookup_booking', {
      p_booking_reference: ref.trim().toUpperCase(),
      p_customer_email: email.trim().toLowerCase(),
    });

    if (error) {
      console.error('[booking lookup API] error:', error.message);
      return NextResponse.json(
        { error: 'server_error', message: 'Failed to look up booking' },
        { status: 500 }
      );
    }

    if (data && data.error) {
      const status = data.error === 'not_found' ? 404 : 400;
      return NextResponse.json(data, { status });
    }

    return NextResponse.json(data, {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (err) {
    console.error('[booking lookup API] unexpected error:', err);
    return NextResponse.json(
      { error: 'server_error', message: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}
