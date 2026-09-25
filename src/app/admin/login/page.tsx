'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Show error from redirect (e.g. ?error=not_admin)
  useEffect(() => {
    const errParam = searchParams.get('error');
    if (errParam === 'not_admin') {
      setError('This account is not authorized to access the admin dashboard.');
    }
  }, [searchParams]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const supabase = createClient();
      const { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password });

      if (signInError) {
        if (signInError.message?.toLowerCase().includes('email not confirmed')) {
          setError('Please confirm your email address before signing in.');
        } else {
          setError('Invalid email or password.');
        }
        setLoading(false);
        return;
      }

      if (!data.user) {
        setError('Authentication failed. Please try again.');
        setLoading(false);
        return;
      }

      // Verify admin role from app_metadata (set server-side only — cannot be spoofed)
      const meta = data.user.app_metadata as Record<string, string> | undefined;
      if (meta?.role !== 'admin') {
        await supabase.auth.signOut();
        setError('This account is not authorized to access the admin dashboard.');
        setLoading(false);
        return;
      }

      router.replace('/admin');
    } catch {
      setError('Authentication service unavailable. Please try again.');
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleLogin} className="space-y-4">
      <div>
        <label className="block text-stone-400 text-xs mb-1.5">Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
          className="w-full bg-stone-900 border border-stone-700 rounded-md px-3 py-2.5 text-white text-sm placeholder-stone-600 focus:outline-none focus:border-stone-500"
          placeholder="admin@hiddenroadtours.com"
        />
      </div>
      <div>
        <label className="block text-stone-400 text-xs mb-1.5">Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="current-password"
          className="w-full bg-stone-900 border border-stone-700 rounded-md px-3 py-2.5 text-white text-sm placeholder-stone-600 focus:outline-none focus:border-stone-500"
          placeholder="••••••••"
        />
      </div>

      {error && (
        <div className="bg-red-950/50 border border-red-800 rounded-md px-3 py-2.5 text-red-400 text-xs">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-amber-700 hover:bg-amber-600 disabled:opacity-50 text-white text-sm font-medium py-2.5 rounded-md transition-colors"
      >
        {loading ? 'Signing in…' : 'Sign In'}
      </button>
    </form>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen bg-stone-950 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="text-white font-semibold text-lg mb-1">Hidden Road Tours</div>
          <div className="text-stone-500 text-sm">Admin Access</div>
        </div>
        <Suspense fallback={
          <div className="space-y-4">
            <div className="h-10 bg-stone-900 rounded-md animate-pulse" />
            <div className="h-10 bg-stone-900 rounded-md animate-pulse" />
            <div className="h-10 bg-amber-900/30 rounded-md animate-pulse" />
          </div>
        }>
          <AdminLoginForm />
        </Suspense>
      </div>
    </div>
  );
}
