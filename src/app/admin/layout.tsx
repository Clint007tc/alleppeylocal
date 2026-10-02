'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

const NAV_ITEMS = [
  { href: '/admin', label: 'Dashboard', icon: '◈' },
  { href: '/admin/sessions', label: 'Sessions', icon: '⚙' },
  { href: '/admin/calendar', label: 'Calendar', icon: '◻' },
  { href: '/admin/bookings', label: 'Bookings', icon: '≡' },
  { href: '/admin/shop', label: 'Heritage Catalog', icon: '🏺' },
  { href: '/admin/shop/orders', label: 'POD Orders', icon: '📦' },
  { href: '/admin/audit-log', label: 'Audit Log', icon: '◎' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const isLoginPage = pathname === '/admin/login';

  const [checking, setChecking] = useState(!isLoginPage);
  const [adminEmail, setAdminEmail] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    // Never run auth check on the login page — render it immediately
    if (isLoginPage) {
      setChecking(false);
      return;
    }

    let cancelled = false;

    // Safety timeout: if Supabase never responds, stop blocking after 8 seconds
    const timeout = setTimeout(() => {
      if (!cancelled) {
        router.replace('/admin/login');
      }
    }, 8000);

    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user }, error }) => {
      if (cancelled) return;
      clearTimeout(timeout);

      if (error || !user) {
        router.replace('/admin/login');
        return;
      }
      const meta = user.app_metadata as Record<string, string> | undefined;
      if (meta?.role !== 'admin') {
        router.replace('/admin/login?error=not_admin');
        return;
      }
      setAdminEmail(user.email || '');
      setChecking(false);
    }).catch(() => {
      if (!cancelled) {
        clearTimeout(timeout);
        router.replace('/admin/login');
      }
    });

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [isLoginPage, router]);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace('/admin/login');
  };

  // Login page: render with no chrome, no auth gate
  if (isLoginPage) {
    return <>{children}</>;
  }

  // Protected pages: show loading while verifying
  if (checking) {
    return (
      <div className="min-h-screen bg-stone-950 flex items-center justify-center">
        <div className="text-stone-400 text-sm">Verifying access…</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-950 flex">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-56 bg-stone-900 border-r border-stone-800 flex flex-col transform transition-transform duration-200 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="px-5 py-5 border-b border-stone-800">
          <div className="text-white font-semibold text-sm tracking-wide">Hidden Road Tours</div>
          <div className="text-stone-500 text-xs mt-0.5">Admin</div>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-0.5">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className="flex items-center gap-3 px-3 py-2 rounded-md text-stone-400 hover:text-white hover:bg-stone-800 transition-colors text-sm"
            >
              <span className="text-base w-5 text-center">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="px-4 py-4 border-t border-stone-800">
          <div className="text-stone-500 text-xs truncate mb-2">{adminEmail}</div>
          <button
            onClick={handleSignOut}
            className="text-stone-500 hover:text-red-400 text-xs transition-colors"
          >
            Sign out
          </button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <div className="flex-1 lg:ml-56 flex flex-col min-h-screen">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-stone-950 border-b border-stone-800 px-4 py-3 flex items-center gap-3 lg:hidden">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-stone-400 hover:text-white p-1"
            aria-label="Open menu"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <span className="text-white text-sm font-medium">Admin</span>
        </header>

        <main className="flex-1 p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
