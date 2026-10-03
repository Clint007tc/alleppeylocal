import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

function getProjectRef(): string {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
  return url.match(/https:\/\/([^.]+)\./)?.[1] ?? '';
}

export async function middleware(request: NextRequest) {
  // ── Step 1: Inject x-sb-token header into request cookies ──────────────────
  // Safari/iframe environments cannot set SameSite=None cookies reliably, so
  // the browser client sends the auth token as a custom header instead.
  // We read it here and inject it as a real cookie so the server Supabase
  // client (which reads from next/headers cookies()) can find the session.
  const token = request.headers.get('x-sb-token');
  const ref = getProjectRef();
  const cookieName = ref ? `sb-${ref}-auth-token` : '';

  // Build a mutable headers object for the forwarded request
  const requestHeaders = new Headers(request.headers);

  if (token && cookieName) {
    const hasCookie = request.cookies.getAll().some((c) => c.name.includes('auth-token'));
    if (!hasCookie) {
      // Inject into the request cookie header so next/headers sees it
      const existingCookie = requestHeaders.get('cookie') ?? '';
      const injected = `${cookieName}=${encodeURIComponent(token)}`;
      requestHeaders.set('cookie', existingCookie ? `${existingCookie}; ${injected}` : injected);
    }
  }

  // ── Step 2: Create supabaseResponse with the modified request ───────────────
  let supabaseResponse = NextResponse.next({
    request: { headers: requestHeaders },
  });

  // ── Step 3: Create Supabase server client for session refresh ───────────────
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          // Read from the modified request headers (includes injected token)
          const cookieHeader = requestHeaders.get('cookie') ?? '';
          return cookieHeader
            .split(';')
            .filter(Boolean)
            .map((c) => {
              const idx = c.indexOf('=');
              if (idx === -1) return null;
              return {
                name: c.slice(0, idx).trim(),
                value: decodeURIComponent(c.slice(idx + 1).trim()),
              };
            })
            .filter((c): c is { name: string; value: string } => c !== null && c.name.length > 0);
        },
        setAll(cookiesToSet) {
          // Forward refreshed cookies to both the request and response
          cookiesToSet.forEach(({ name, value }) => {
            requestHeaders.append('cookie', `${name}=${encodeURIComponent(value)}`);
          });
          supabaseResponse = NextResponse.next({
            request: { headers: requestHeaders },
          });
          cookiesToSet.forEach(({ name, value, options }) => {
            supabaseResponse.cookies.set(name, value, {
              ...options,
              sameSite: 'none',
              secure: true,
            });
          });
        },
      },
    }
  );

  // ── Step 4: Refresh session (required for Server Components / API routes) ───
  await supabase.auth.getUser();

  // ── Step 5: If we injected a token, also set it on the response cookie ──────
  // This ensures the cookie is present for subsequent requests too.
  if (token && cookieName) {
    const hasCookieOnResponse = supabaseResponse.cookies.get(cookieName);
    if (!hasCookieOnResponse) {
      supabaseResponse.cookies.set(cookieName, token, {
        path: '/',
        sameSite: 'none',
        secure: true,
        httpOnly: false,
      });
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
