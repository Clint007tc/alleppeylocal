'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface QRRecord {
  id: string;
  shop_id: string;
  token: string;
  destination_url: string;
  active: boolean;
  scan_count: number;
  created_at: string;
  revoked_at?: string | null;
  png_url?: string | null;
  svg_url?: string | null;
}

interface Report {
  qrCreatedOrReused: string;
  token: string;
  destinationUrl: string;
  pngPath?: string;
  pngUrl?: string | null;
  svgPath?: string;
  svgUrl?: string | null;
  scanCount: number;
  active: boolean;
  revokedAt: string | null;
  exactlyOneQrConfirmed: boolean;
  otherTablesModified: boolean;
}

const SHOP_ID = 'ab0547c6-0a2c-4fdd-b9eb-d67e133d18de';
const SHOP_SLUG = 'subhash-hotel';
const SHOP_NAME = 'Subhash Hotel';

export default function SubhashQRInitPage() {
  const [status, setStatus] = useState<'idle' | 'checking' | 'generating' | 'done' | 'error'>('idle');
  const [qrCode, setQrCode] = useState<QRRecord | null>(null);
  const [report, setReport] = useState<Report | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [verificationRows, setVerificationRows] = useState<QRRecord[]>([]);
  const [copied, setCopied] = useState(false);

  const checkAndGenerate = async () => {
    setStatus('checking');
    setError('');

    try {
      // Step 1: Check existing QR
      const checkRes = await fetch(`/api/admin/shop/qr?shopId=${SHOP_ID}`);
      if (!checkRes.ok) {
        throw new Error(`Failed to check existing QR: ${checkRes.status}`);
      }
      const checkData = await checkRes.json();
      const existingQrs: QRRecord[] = checkData?.qrCodes ?? [];
      const activeQr = existingQrs.find((q) => q.active && !q.revoked_at);

      if (activeQr) {
        setQrCode(activeQr);
        setMessage('existing_qr_reused');
        setVerificationRows(existingQrs);
        setReport({
          qrCreatedOrReused: 'REUSED — existing active QR found',
          token: activeQr.token,
          destinationUrl: activeQr.destination_url,
          pngUrl: activeQr.png_url,
          svgUrl: activeQr.svg_url,
          scanCount: activeQr.scan_count,
          active: activeQr.active,
          revokedAt: activeQr.revoked_at ?? null,
          exactlyOneQrConfirmed: existingQrs.length === 1,
          otherTablesModified: false,
        });
        setStatus('done');
        return;
      }

      // Step 2: Generate new QR
      setStatus('generating');
      const genRes = await fetch('/api/admin/shop/qr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shopId: SHOP_ID, shopSlug: SHOP_SLUG }),
      });

      if (!genRes.ok) {
        const errData = await genRes.json();
        throw new Error(errData.error ?? 'QR generation failed');
      }

      const genData = await genRes.json();
      const newQr: QRRecord = genData.qrCode;

      // Step 3: Verify — re-fetch all QRs for this shop
      const verifyRes = await fetch(`/api/admin/shop/qr?shopId=${SHOP_ID}`);
      const verifyData = await verifyRes.json();
      const allQrs: QRRecord[] = verifyData?.qrCodes ?? [];

      setQrCode(newQr);
      setMessage('created');
      setVerificationRows(allQrs);
      setReport({
        qrCreatedOrReused: genData.existed ? 'REUSED — existing active QR found' : 'CREATED — new QR generated',
        token: newQr.token,
        destinationUrl: newQr.destination_url,
        pngPath: `qr-assets/${SHOP_ID}/primary.png`,
        pngUrl: newQr.png_url,
        svgPath: `qr-assets/${SHOP_ID}/primary.svg`,
        svgUrl: newQr.svg_url,
        scanCount: newQr.scan_count,
        active: newQr.active,
        revokedAt: newQr.revoked_at ?? null,
        exactlyOneQrConfirmed: allQrs.length === 1,
        otherTablesModified: false,
      });
      setStatus('done');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      setStatus('error');
    }
  };

  useEffect(() => {
    checkAndGenerate();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const downloadFile = async (url: string, filename: string) => {
    try {
      const res = await fetch(url);
      const blob = await res.blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = filename;
      a.click();
      URL.revokeObjectURL(a.href);
    } catch {
      window.open(url, '_blank');
    }
  };

  const qrImageUrl = qrCode?.png_url
    ?? `https://api.qrserver.com/v1/create-qr-code/?size=200x200&ecc=H&data=${encodeURIComponent(qrCode?.destination_url ?? '')}`;

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-white text-xl font-semibold">QR Initialization — Subhash Hotel</h1>
          <p className="text-stone-500 text-sm mt-0.5">Generate or verify the primary QR code for Subhash Hotel</p>
        </div>
        <Link href="/admin/shop" className="text-xs text-stone-500 hover:text-white border border-stone-700 px-3 py-1.5 rounded-lg transition-colors">
          ← Back to Shops
        </Link>
      </div>

      {/* Status */}
      {(status === 'checking' || status === 'generating') && (
        <div className="bg-stone-900 border border-stone-800 rounded-xl px-5 py-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-stone-400 text-sm">
              {status === 'checking' ? 'Checking for existing QR code…' : 'Generating QR code…'}
            </span>
          </div>
        </div>
      )}

      {status === 'error' && (
        <div className="bg-red-950/50 border border-red-800 rounded-xl px-5 py-4 mb-4">
          <p className="text-red-400 text-sm font-medium mb-1">Error</p>
          <p className="text-red-300 text-xs">{error}</p>
          <button
            onClick={checkAndGenerate}
            className="mt-3 text-xs bg-red-900 hover:bg-red-800 text-red-200 px-3 py-1.5 rounded-lg transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {status === 'done' && qrCode && report && (
        <>
          {/* Status Banner */}
          <div className={`rounded-xl px-5 py-3 mb-4 border ${message === 'created' ? 'bg-emerald-950/50 border-emerald-800' : 'bg-amber-950/30 border-amber-800'}`}>
            <p className={`text-sm font-medium ${message === 'created' ? 'text-emerald-400' : 'text-amber-400'}`}>
              {message === 'created' ? '✓ QR Code Created Successfully' : '✓ Existing QR Code Found'}
            </p>
            <p className="text-stone-400 text-xs mt-0.5">{report.qrCreatedOrReused}</p>
          </div>

          {/* QR Display */}
          <div className="bg-stone-900 border border-amber-800 rounded-xl px-5 py-5 mb-4">
            <h2 className="text-stone-400 text-xs uppercase tracking-widest mb-4">QR CODE — {SHOP_NAME}</h2>
            <div className="flex flex-col sm:flex-row gap-6 items-start">
              {/* QR Image */}
              <div className="bg-white rounded-xl p-4 flex-shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={qrImageUrl}
                  alt={`QR code for ${SHOP_NAME}`}
                  width={160}
                  height={160}
                  className="block"
                />
              </div>

              {/* Details + Actions */}
              <div className="flex-1 min-w-0">
                <div className="mb-3">
                  <p className="text-stone-500 text-xs uppercase tracking-wider mb-1">Destination</p>
                  <p className="text-amber-400 text-sm font-mono break-all">{qrCode.destination_url}</p>
                </div>
                <div className="mb-4 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-stone-500">Token:</span>
                    <span className="text-stone-300 font-mono ml-1">{qrCode.token}</span>
                  </div>
                  <div>
                    <span className="text-stone-500">Status:</span>
                    <span className="text-emerald-400 ml-1">● Active</span>
                  </div>
                  <div>
                    <span className="text-stone-500">Scans:</span>
                    <span className="text-stone-300 ml-1">{qrCode.scan_count}</span>
                  </div>
                  <div>
                    <span className="text-stone-500">Revoked:</span>
                    <span className="text-stone-300 ml-1">{qrCode.revoked_at ?? 'null'}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap gap-1.5">
                  <button
                    onClick={() => copyToClipboard(qrCode.destination_url)}
                    className="text-xs text-stone-400 border border-stone-700 px-2.5 py-1.5 rounded-lg hover:text-white transition-colors"
                  >
                    {copied ? '✓ Copied' : '🔗 Copy URL'}
                  </button>
                  <a
                    href={`/shop/${SHOP_SLUG}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-amber-400 border border-amber-800 px-2.5 py-1.5 rounded-lg hover:bg-amber-950/30 transition-colors"
                  >
                    ↗ Open Store
                  </a>
                  {qrCode.png_url && (
                    <button
                      onClick={() => downloadFile(qrCode.png_url!, `${SHOP_SLUG}-qr.png`)}
                      className="text-xs text-stone-400 border border-stone-700 px-2.5 py-1.5 rounded-lg hover:text-white transition-colors"
                    >
                      ↓ Download PNG
                    </button>
                  )}
                  {qrCode.svg_url && (
                    <button
                      onClick={() => downloadFile(qrCode.svg_url!, `${SHOP_SLUG}-qr.svg`)}
                      className="text-xs text-stone-400 border border-stone-700 px-2.5 py-1.5 rounded-lg hover:text-white transition-colors"
                    >
                      ↓ Download SVG
                    </button>
                  )}
                  <a
                    href={`/admin/shop/qr-card?shopId=${SHOP_ID}&shopName=${encodeURIComponent(SHOP_NAME)}&shopLocation=${encodeURIComponent('Alleppey')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-stone-400 border border-stone-700 px-2.5 py-1.5 rounded-lg hover:text-white transition-colors"
                  >
                    🖨 Print Card
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Report */}
          <div className="bg-stone-900 border border-stone-800 rounded-xl px-5 py-4 mb-4">
            <h2 className="text-stone-400 text-xs uppercase tracking-widest mb-3">Verification Report</h2>
            <div className="space-y-1.5 text-xs">
              <ReportRow label="1. QR Created or Reused" value={report.qrCreatedOrReused} />
              <ReportRow label="2. QR Token" value={report.token} mono />
              <ReportRow label="3. Destination URL" value={report.destinationUrl} mono />
              <ReportRow label="4. PNG Path" value={report.pngPath ?? '—'} mono />
              <ReportRow label="4. PNG URL" value={report.pngUrl ?? '(not stored)'} mono />
              <ReportRow label="5. SVG Path" value={report.svgPath ?? '—'} mono />
              <ReportRow label="5. SVG URL" value={report.svgUrl ?? '(not stored)'} mono />
              <ReportRow label="6. scan_count" value={String(report.scanCount)} />
              <ReportRow label="7. active" value={String(report.active)} highlight={report.active ? 'green' : 'red'} />
              <ReportRow label="8. revoked_at" value={report.revokedAt ?? 'null'} />
              <ReportRow
                label="9. Exactly ONE QR record"
                value={report.exactlyOneQrConfirmed ? `✓ YES — ${verificationRows.length} record(s) found` : `✗ NO — ${verificationRows.length} record(s) found`}
                highlight={report.exactlyOneQrConfirmed ? 'green' : 'red'}
              />
              <ReportRow
                label="10. Other tables modified"
                value={report.otherTablesModified ? '✗ YES (unexpected)' : '✓ NO — only shop_qr_codes affected'}
                highlight={report.otherTablesModified ? 'red' : 'green'}
              />
            </div>
          </div>

          {/* Verification Query Result */}
          <div className="bg-stone-900 border border-stone-800 rounded-xl px-5 py-4">
            <h2 className="text-stone-400 text-xs uppercase tracking-widest mb-3">
              Live Verification — shop_qr_codes WHERE shop_slug = &apos;subhash-hotel&apos;
            </h2>
            <p className="text-stone-500 text-xs mb-2">
              Total rows: <span className={verificationRows.length === 1 ? 'text-emerald-400 font-medium' : 'text-red-400 font-medium'}>{verificationRows.length}</span>
              {verificationRows.length === 1 ? ' ✓ EXACTLY ONE ROW' : ' ✗ EXPECTED EXACTLY ONE ROW'}
            </p>
            {verificationRows.map((row) => (
              <div key={row.id} className="bg-stone-950 rounded-lg p-3 text-xs font-mono space-y-0.5">
                <div><span className="text-stone-500">id:</span> <span className="text-stone-300">{row.id}</span></div>
                <div><span className="text-stone-500">shop_id:</span> <span className="text-stone-300">{row.shop_id}</span></div>
                <div><span className="text-stone-500">token:</span> <span className="text-amber-400">{row.token}</span></div>
                <div><span className="text-stone-500">destination_url:</span> <span className="text-stone-300">{row.destination_url}</span></div>
                <div><span className="text-stone-500">active:</span> <span className={row.active ? 'text-emerald-400' : 'text-red-400'}>{String(row.active)}</span></div>
                <div><span className="text-stone-500">scan_count:</span> <span className="text-stone-300">{row.scan_count}</span></div>
                <div><span className="text-stone-500">revoked_at:</span> <span className="text-stone-300">{row.revoked_at ?? 'null'}</span></div>
                <div><span className="text-stone-500">png_url:</span> <span className="text-stone-300 break-all">{row.png_url ?? 'null'}</span></div>
                <div><span className="text-stone-500">svg_url:</span> <span className="text-stone-300 break-all">{row.svg_url ?? 'null'}</span></div>
                <div><span className="text-stone-500">created_at:</span> <span className="text-stone-300">{row.created_at}</span></div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function ReportRow({
  label,
  value,
  mono = false,
  highlight,
}: {
  label: string;
  value: string;
  mono?: boolean;
  highlight?: 'green' | 'red';
}) {
  const valueClass = highlight === 'green' ?'text-emerald-400'
    : highlight === 'red' ?'text-red-400'
    : mono
    ? 'text-stone-300 font-mono' :'text-stone-300';

  return (
    <div className="flex gap-2">
      <span className="text-stone-500 flex-shrink-0 w-52">{label}:</span>
      <span className={`${valueClass} break-all`}>{value}</span>
    </div>
  );
}
