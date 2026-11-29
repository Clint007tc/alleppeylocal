'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';

interface QRCardData {
  shopName: string;
  shopLocation: string;
  destinationUrl: string;
  pngUrl: string | null;
  token: string;
}

export default function QRCardPage() {
  const searchParams = useSearchParams();
  const shopId = searchParams.get('shopId');
  const shopName = searchParams.get('shopName') ?? '';
  const shopLocation = searchParams.get('shopLocation') ?? 'Alleppey';
  const [data, setData] = useState<QRCardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!shopId) { setError('Missing shopId'); setLoading(false); return; }

    const load = async () => {
      try {
        const qrRes = await fetch(`/api/admin/shop/qr?shopId=${shopId}`);
        const qrData = await qrRes.json();
        const activeQr = qrData?.qrCodes?.find((q: { active: boolean; revoked_at?: string }) => q.active && !q.revoked_at);

        if (!activeQr) {
          setError('No active QR found for this shop');
          setLoading(false);
          return;
        }

        setData({
          shopName: shopName || 'Shop',
          shopLocation: shopLocation,
          destinationUrl: activeQr.destination_url,
          pngUrl: activeQr.png_url,
          token: activeQr.token,
        });
      } catch {
        setError('Failed to load QR card data');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [shopId, shopName, shopLocation]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-950 flex items-center justify-center">
        <p className="text-stone-400 text-sm">Loading QR card…</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-stone-950 flex items-center justify-center px-4">
        <div className="text-center">
          <p className="text-red-400 text-sm mb-4">{error || 'QR card data unavailable'}</p>
          <button onClick={() => window.history.back()} className="text-stone-400 text-xs border border-stone-700 px-4 py-2 rounded">
            ← Back
          </button>
        </div>
      </div>
    );
  }

  const qrImageUrl = data.pngUrl
    ? data.pngUrl
    : `https://api.qrserver.com/v1/create-qr-code/?size=300x300&ecc=H&data=${encodeURIComponent(data.destinationUrl)}`;

  return (
    <>
      <style>{`
        @media print {
          body { margin: 0; padding: 0; background: white; }
          .no-print { display: none !important; }
          .print-card { box-shadow: none !important; border: 1px solid #e5e7eb !important; }
          @page { size: 85mm 140mm; margin: 0; }
        }
      `}</style>

      <div className="no-print min-h-screen bg-stone-950 flex flex-col items-center justify-center px-4 py-12">
        <div className="mb-8 text-center">
          <h1 className="text-white text-lg font-medium mb-1">QR Print Card</h1>
          <p className="text-stone-500 text-xs">{data.shopName} — {data.shopLocation}</p>
        </div>

        {/* Card preview */}
        <div className="print-card bg-white rounded-2xl shadow-2xl overflow-hidden" style={{ width: '340px' }}>
          {/* Top section — shop identity */}
          <div className="bg-stone-900 px-8 pt-8 pb-6 text-center">
            <p className="text-stone-400 text-xs font-semibold uppercase tracking-[0.25em] mb-2">
              {data.shopLocation.toUpperCase()}
            </p>
            <h2 className="text-white text-2xl font-bold tracking-tight leading-tight mb-1">
              {data.shopName.toUpperCase()}
            </h2>
            <p className="text-stone-400 text-xs italic mt-2">
              Take a piece of the story home.
            </p>
          </div>

          {/* QR section */}
          <div className="bg-white px-8 py-6 flex flex-col items-center">
            <div className="bg-white border-4 border-stone-100 rounded-xl p-3 shadow-sm mb-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrImageUrl}
                alt={`QR code for ${data.shopName}`}
                width={180}
                height={180}
                className="block"
              />
            </div>

            <p className="text-stone-800 text-xs font-bold uppercase tracking-[0.2em] mb-1">
              SCAN TO DISCOVER
            </p>
            <p className="text-stone-400 text-xs text-center leading-relaxed">
              Local story &amp; merchandise
            </p>
          </div>

          {/* Footer */}
          <div className="bg-stone-50 border-t border-stone-100 px-8 py-3 flex items-center justify-between">
            <p className="text-stone-400 text-xs">by Hidden Road</p>
            <p className="text-stone-300 text-xs font-mono">{data.token}</p>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-8 flex items-center gap-3 flex-wrap justify-center">
          <button
            onClick={handlePrint}
            className="bg-white text-stone-900 font-semibold text-sm px-6 py-2.5 rounded-full hover:bg-stone-100 transition-colors"
          >
            🖨 Print Card
          </button>
          <button
            onClick={() => window.history.back()}
            className="text-stone-400 text-sm border border-stone-700 px-6 py-2.5 rounded-full hover:text-white transition-colors"
          >
            ← Back
          </button>
        </div>

        <p className="mt-4 text-stone-600 text-xs text-center max-w-xs">
          Print on card stock (85×54mm / business card size) for best results.
        </p>
      </div>
    </>
  );
}
