import { redirect, notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

interface Props {
  params: Promise<{ token: string }>;
}

export default async function QREntryPage({ params }: Props) {
  const { token } = await params;

  if (!token || token.length > 64) {
    notFound();
  }

  const supabase = await createClient();

  // Atomic scan increment via DB function
  const { data, error } = await supabase.rpc('increment_qr_scan_count', { p_token: token });

  if (error || !data || data.length === 0) {
    notFound();
  }

  const row = data[0];

  // Revoked or inactive QR
  if (!row.active || row.revoked_at) {
    return (
      <div className="min-h-screen bg-stone-950 flex items-center justify-center px-4">
        <div className="text-center max-w-sm">
          <div className="text-4xl mb-4">🔒</div>
          <h1 className="text-white font-fraunces text-2xl mb-3">This QR is no longer active</h1>
          <p className="text-stone-400 text-sm leading-relaxed mb-6">
            This QR code has been deactivated. Please contact the shop for an updated QR code.
          </p>
          <a
            href="/"
            className="inline-block text-xs text-stone-500 hover:text-white transition-colors border border-stone-700 px-4 py-2 rounded-full"
          >
            Visit Hidden Road
          </a>
        </div>
      </div>
    );
  }

  // Redirect to shop storefront
  redirect(`/shop/${row.shop_slug}`);
}
