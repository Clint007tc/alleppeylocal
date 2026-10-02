'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';

interface Shop {
  id: string;
  name: string;
  slug: string;
  short_description?: string;
  tagline?: string;
  location?: string;
  owner_name?: string;
  active: boolean;
  featured: boolean;
  created_at: string;
}

interface Product {
  id: string;
  shop_id: string;
  name: string;
  price: number;
  selling_price?: number;
  currency: string;
  product_type?: string;
  product_status?: string;
  active: boolean;
  featured: boolean;
  mockup_url?: string;
}

interface Catalog {
  id: string;
  shop_id: string;
  name: string;
  slug: string;
  description?: string;
  cover_image_url?: string;
  active: boolean;
  display_order: number;
  product_count: number;
  created_at: string;
}

interface ShopWithProducts extends Shop {
  products?: Product[];
  expanded?: boolean;
  catalogsExpanded?: boolean;
  catalogs?: Catalog[];
}

const productTypeLabel: Record<string, string> = {
  t_shirt: 'T-Shirt', tote_bag: 'Tote Bag', poster: 'Poster', mug: 'Mug', cap: 'Cap', other: 'Other',
};

const statusColors: Record<string, string> = {
  active: 'text-emerald-400 border-emerald-800 bg-emerald-950/30',
  draft: 'text-amber-400 border-amber-800 bg-amber-950/30',
  inactive: 'text-stone-500 border-stone-700 bg-stone-900',
};

export default function AdminShopsPage() {
  const [shops, setShops] = useState<ShopWithProducts[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [showCreateShop, setShowCreateShop] = useState(false);
  const [showCreateProduct, setShowCreateProduct] = useState<string | null>(null); // shopId
  const [showVariants, setShowVariants] = useState<string | null>(null); // productId
  const [showQR, setShowQR] = useState<string | null>(null); // shopId
  const [showCreateCatalog, setShowCreateCatalog] = useState<string | null>(null); // shopId
  const [editCatalog, setEditCatalog] = useState<Catalog | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/shop/shops');
      if (!res.ok) throw new Error('Failed to load shops');
      const data = await res.json();
      setShops(data?.shops ?? []);
    } catch {
      setError('Unable to load shops.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const flash = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const loadProducts = async (shopId: string) => {
    const res = await fetch(`/api/admin/shop/products?shopId=${shopId}`);
    const data = await res.json();
    setShops((prev) => prev.map((s) => s.id === shopId ? { ...s, products: data?.products ?? [], expanded: true } : s));
  };

  const loadCatalogs = async (shopId: string) => {
    const res = await fetch(`/api/admin/shop/catalogs?shopId=${shopId}`);
    const data = await res.json();
    setShops((prev) => prev.map((s) => s.id === shopId ? { ...s, catalogs: data?.catalogs ?? [], catalogsExpanded: true } : s));
  };

  const toggleExpand = (shop: ShopWithProducts) => {
    if (shop.expanded) {
      setShops((prev) => prev.map((s) => s.id === shop.id ? { ...s, expanded: false } : s));
    } else {
      loadProducts(shop.id);
    }
  };

  const toggleCatalogsExpand = (shop: ShopWithProducts) => {
    if (shop.catalogsExpanded) {
      setShops((prev) => prev.map((s) => s.id === shop.id ? { ...s, catalogsExpanded: false } : s));
    } else {
      loadCatalogs(shop.id);
    }
  };

  const toggleShopActive = async (shop: Shop) => {
    setSaving(true);
    await fetch('/api/admin/shop/shops', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: shop.id, active: !shop.active }),
    });
    await load();
    setSaving(false);
  };

  const toggleFeatured = async (shop: Shop) => {
    setSaving(true);
    await fetch('/api/admin/shop/shops', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: shop.id, featured: !shop.featured }),
    });
    await load();
    setSaving(false);
  };

  const setProductStatus = async (product: Product, status: string) => {
    setSaving(true);
    await fetch('/api/admin/shop/products', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: product.id, product_status: status }),
    });
    const shop = shops.find((s) => s.id === product.shop_id);
    if (shop) await loadProducts(shop.id);
    setSaving(false);
    flash(`Product ${status === 'active' ? 'published' : status}`);
  };

  return (
    <div className="max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-white text-xl font-semibold">Heritage Collections</h1>
          <p className="text-stone-500 text-sm mt-0.5">Manage story-driven shops and print-on-demand merchandise</p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/admin/shop/orders" className="bg-stone-800 hover:bg-stone-700 text-stone-300 text-sm px-4 py-2 rounded-md transition-colors">
            Orders →
          </Link>
          <button
            onClick={() => setShowCreateShop(true)}
            className="bg-amber-700 hover:bg-amber-600 text-white text-sm px-4 py-2 rounded-md transition-colors"
          >
            + New Shop
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="bg-emerald-950/50 border border-emerald-800 rounded-lg px-4 py-3 text-emerald-400 text-sm mb-4">{successMsg}</div>
      )}
      {error && (
        <div className="bg-red-950/50 border border-red-800 rounded-lg px-4 py-3 text-red-400 text-sm mb-4">{error}</div>
      )}

      {loading ? (
        <div className="text-stone-500 text-sm">Loading…</div>
      ) : shops.length === 0 ? (
        <div className="text-center py-16 bg-stone-900 border border-stone-800 rounded-xl">
          <div className="text-4xl mb-3 opacity-30">🏺</div>
          <p className="text-stone-500 text-sm">No collections yet.</p>
          <p className="text-stone-600 text-xs mt-1">Create your first heritage shop/story to get started.</p>
          <button
            onClick={() => setShowCreateShop(true)}
            className="mt-4 bg-amber-700 hover:bg-amber-600 text-white text-sm px-5 py-2 rounded-lg transition-colors"
          >
            Create First Shop
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {shops.map((shop) => (
            <div key={shop.id} className="bg-stone-900 border border-stone-800 rounded-xl overflow-hidden">
              <div className="flex items-center gap-4 px-5 py-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-white font-medium text-sm">{shop.name}</span>
                    {shop.featured && (
                      <span className="text-xs bg-amber-900/50 text-amber-400 border border-amber-800 rounded-full px-2 py-0.5">Featured</span>
                    )}
                    <span className={`text-xs rounded-full px-2 py-0.5 ${shop.active ? 'bg-emerald-950/50 text-emerald-400 border border-emerald-800' : 'bg-stone-800 text-stone-500 border border-stone-700'}`}>
                      {shop.active ? 'Active' : 'Hidden'}
                    </span>
                  </div>
                  <p className="text-stone-500 text-xs mt-0.5">{shop.location ?? '—'} {shop.owner_name ? `· ${shop.owner_name}` : ''}</p>
                  <p className="text-stone-600 text-xs mt-0.5 truncate max-w-xs">{shop.short_description ?? shop.tagline ?? ''}</p>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0 flex-wrap justify-end">
                  <button onClick={() => toggleFeatured(shop)} disabled={saving} className="text-xs text-stone-500 hover:text-amber-400 transition-colors px-2 py-1 rounded border border-stone-700 hover:border-amber-800">
                    {shop.featured ? 'Unfeature' : 'Feature'}
                  </button>
                  <button onClick={() => toggleShopActive(shop)} disabled={saving} className={`text-xs px-2 py-1 rounded border transition-colors ${shop.active ? 'text-stone-400 border-stone-700 hover:text-red-400 hover:border-red-800' : 'text-emerald-400 border-emerald-800 hover:bg-emerald-950/30'}`}>
                    {shop.active ? 'Hide' : 'Show'}
                  </button>
                  <button onClick={() => setShowQR(showQR === shop.id ? null : shop.id)} className="text-xs text-stone-500 hover:text-white transition-colors px-2 py-1 rounded border border-stone-700">
                    QR
                  </button>
                  <button onClick={() => toggleCatalogsExpand(shop)} className="text-xs text-amber-500 hover:text-amber-300 transition-colors px-2 py-1 rounded border border-amber-800 hover:border-amber-600">
                    {shop.catalogsExpanded ? 'Catalogs ▲' : 'Catalogs ▼'}
                  </button>
                  <button onClick={() => setShowCreateProduct(shop.id)} className="text-xs text-amber-400 hover:text-amber-300 transition-colors px-2 py-1 rounded border border-amber-800 hover:border-amber-600">
                    + Product
                  </button>
                  <a href={`/shop/${shop.slug}`} target="_blank" rel="noopener noreferrer" className="text-xs text-stone-500 hover:text-white transition-colors px-2 py-1 rounded border border-stone-700">
                    View →
                  </a>
                  <button onClick={() => toggleExpand(shop)} className="text-xs text-stone-500 hover:text-white transition-colors px-2 py-1 rounded border border-stone-700">
                    {shop.expanded ? 'Hide ▲' : 'Products ▼'}
                  </button>
                </div>
              </div>

              {/* QR Panel */}
              {showQR === shop.id && (
                <QRPanel shopId={shop.id} shopSlug={shop.slug} shopName={shop.name} onClose={() => setShowQR(null)} />
              )}

              {/* Catalogs Panel */}
              {shop.catalogsExpanded && (
                <CatalogsPanel
                  shop={shop}
                  catalogs={shop.catalogs ?? []}
                  onAddCatalog={() => setShowCreateCatalog(shop.id)}
                  onEditCatalog={(catalog) => setEditCatalog(catalog)}
                  onRefresh={() => loadCatalogs(shop.id)}
                  onFlash={flash}
                />
              )}

              {/* Products */}
              {shop.expanded && (
                <div className="border-t border-stone-800 px-5 py-4">
                  <h3 className="text-stone-400 text-xs uppercase tracking-widest mb-3">Products</h3>
                  {!shop.products?.length ? (
                    <p className="text-stone-600 text-xs">No products yet. Click &quot;+ Product&quot; to add one.</p>
                  ) : (
                    <div className="space-y-2">
                      {shop.products.map((product) => (
                        <div key={product.id} className="flex items-center gap-3 bg-stone-950 border border-stone-800 rounded-lg px-4 py-2.5">
                          <div className="flex-1 min-w-0">
                            <span className="text-white text-xs font-medium">{product.name}</span>
                            <span className="text-stone-500 text-xs ml-2">₹{Number(product.selling_price ?? product.price).toLocaleString('en-IN')}</span>
                            <span className="text-stone-600 text-xs ml-2">{productTypeLabel[product.product_type ?? 'other'] ?? 'Other'}</span>
                          </div>
                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            <span className={`text-xs px-2 py-0.5 rounded border ${statusColors[product.product_status ?? 'draft'] ?? statusColors.draft}`}>
                              {product.product_status ?? 'draft'}
                            </span>
                            {product.product_status !== 'active' && (
                              <button onClick={() => setProductStatus(product, 'active')} disabled={saving} className="text-xs text-emerald-400 border border-emerald-800 px-2 py-0.5 rounded hover:bg-emerald-950/30 transition-colors">
                                Publish
                              </button>
                            )}
                            {product.product_status === 'active' && (
                              <button onClick={() => setProductStatus(product, 'inactive')} disabled={saving} className="text-xs text-stone-400 border border-stone-700 px-2 py-0.5 rounded hover:text-red-400 transition-colors">
                                Unpublish
                              </button>
                            )}
                            <button onClick={() => setShowVariants(showVariants === product.id ? null : product.id)} className="text-xs text-stone-500 border border-stone-700 px-2 py-0.5 rounded hover:text-white transition-colors">
                              Variants
                            </button>
                          </div>
                        </div>
                      ))}
                      {/* Variants panel */}
                      {showVariants && shop.products.find((p) => p.id === showVariants) && (
                        <VariantsPanel
                          productId={showVariants}
                          productName={shop.products.find((p) => p.id === showVariants)?.name ?? ''}
                          onClose={() => setShowVariants(null)}
                        />
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Create Shop Modal */}
      {showCreateShop && (
        <CreateShopModal
          onClose={() => setShowCreateShop(false)}
          onCreated={() => { setShowCreateShop(false); load(); flash('Shop created!'); }}
        />
      )}

      {/* Create Product Modal */}
      {showCreateProduct && (
        <CreateProductModal
          shopId={showCreateProduct}
          onClose={() => setShowCreateProduct(null)}
          onCreated={() => {
            const shopId = showCreateProduct;
            setShowCreateProduct(null);
            loadProducts(shopId);
            flash('Product created!');
          }}
        />
      )}

      {/* Create Catalog Modal */}
      {showCreateCatalog && (
        <CreateCatalogModal
          shopId={showCreateCatalog}
          onClose={() => setShowCreateCatalog(null)}
          onCreated={(shopId) => {
            setShowCreateCatalog(null);
            loadCatalogs(shopId);
            flash('Catalog created!');
          }}
        />
      )}

      {/* Edit Catalog Modal */}
      {editCatalog && (
        <EditCatalogModal
          catalog={editCatalog}
          onClose={() => setEditCatalog(null)}
          onSaved={() => {
            const shopId = editCatalog.shop_id;
            setEditCatalog(null);
            loadCatalogs(shopId);
            flash('Catalog updated!');
          }}
        />
      )}
    </div>
  );
}

// ---- Catalogs Panel ----
function CatalogsPanel({
  shop,
  catalogs,
  onAddCatalog,
  onEditCatalog,
  onRefresh,
  onFlash,
}: {
  shop: ShopWithProducts;
  catalogs: Catalog[];
  onAddCatalog: () => void;
  onEditCatalog: (catalog: Catalog) => void;
  onRefresh: () => void;
  onFlash: (msg: string) => void;
}) {
  const [toggling, setToggling] = useState<string | null>(null);

  const toggleActive = async (catalog: Catalog) => {
    setToggling(catalog.id);
    await fetch('/api/admin/shop/catalogs', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: catalog.id, active: !catalog.active }),
    });
    onRefresh();
    setToggling(null);
    onFlash(catalog.active ? 'Catalog deactivated' : 'Catalog activated');
  };

  return (
    <div className="border-t border-stone-800 bg-stone-950/50 px-5 py-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-stone-400 text-xs uppercase tracking-widest">Catalogs — {shop.name}</h3>
        <button
          onClick={onAddCatalog}
          className="text-xs bg-amber-700 hover:bg-amber-600 text-white px-3 py-1.5 rounded-lg transition-colors"
        >
          + Add Catalog
        </button>
      </div>

      {catalogs.length === 0 ? (
        <p className="text-stone-600 text-xs">No catalogs yet. Add one to organise products into collections.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-stone-500 border-b border-stone-800">
                <th className="text-left pb-2 font-normal">Catalog</th>
                <th className="text-right pb-2 font-normal pr-4">Products</th>
                <th className="text-left pb-2 font-normal">Status</th>
                <th className="text-right pb-2 font-normal pr-4">Order</th>
                <th className="text-left pb-2 font-normal">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-800/50">
              {catalogs.map((catalog) => (
                <tr key={catalog.id} className="group">
                  <td className="py-2.5 pr-4">
                    <div>
                      <span className="text-white font-medium">{catalog.name}</span>
                      <span className="text-stone-600 ml-2 font-mono">{catalog.slug}</span>
                    </div>
                    {catalog.description && (
                      <p className="text-stone-600 text-xs mt-0.5 truncate max-w-xs">{catalog.description}</p>
                    )}
                  </td>
                  <td className="py-2.5 text-right pr-4 text-stone-400">{catalog.product_count}</td>
                  <td className="py-2.5 pr-4">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded border text-xs ${catalog.active ? 'text-emerald-400 border-emerald-800 bg-emerald-950/30' : 'text-amber-400 border-amber-800 bg-amber-950/30'}`}>
                      {catalog.active ? 'Active' : 'Draft'}
                    </span>
                  </td>
                  <td className="py-2.5 text-right pr-4 text-stone-500">{catalog.display_order}</td>
                  <td className="py-2.5">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => onEditCatalog(catalog)}
                        className="text-xs text-stone-400 border border-stone-700 px-2 py-0.5 rounded hover:text-white hover:border-stone-500 transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => toggleActive(catalog)}
                        disabled={toggling === catalog.id}
                        className={`text-xs px-2 py-0.5 rounded border transition-colors disabled:opacity-50 ${
                          catalog.active
                            ? 'text-stone-400 border-stone-700 hover:text-amber-400 hover:border-amber-800' :'text-emerald-400 border-emerald-800 hover:bg-emerald-950/30'
                        }`}
                      >
                        {toggling === catalog.id ? '…' : catalog.active ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ---- QR Panel ----
function QRPanel({ shopId, shopSlug, shopName, onClose }: { shopId: string; shopSlug: string; shopName: string; onClose: () => void }) {
  const [qrCodes, setQrCodes] = useState<Array<{ id: string; token: string; destination_url: string; active: boolean; scan_count: number; created_at: string; revoked_at?: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [copied, setCopied] = useState('');

  const load = useCallback(async () => {
    const res = await fetch(`/api/admin/shop/qr?shopId=${shopId}`);
    const data = await res.json();
    setQrCodes(data?.qrCodes ?? []);
    setLoading(false);
  }, [shopId]);

  useEffect(() => { load(); }, [load]);

  const generate = async () => {
    setGenerating(true);
    await fetch('/api/admin/shop/qr', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ shopId, shopSlug }),
    });
    await load();
    setGenerating(false);
  };

  const revoke = async (id: string) => {
    await fetch('/api/admin/shop/qr', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, action: 'revoke' }),
    });
    await load();
  };

  const regenerate = async (id: string) => {
    await fetch('/api/admin/shop/qr', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, action: 'regenerate' }),
    });
    await load();
  };

  const copyLink = (url: string, id: string) => {
    navigator.clipboard.writeText(url).then(() => {
      setCopied(id);
      setTimeout(() => setCopied(''), 2000);
    });
  };

  const activeQr = qrCodes.find((q) => q.active);

  return (
    <div className="border-t border-stone-800 bg-stone-950 px-5 py-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-stone-400 text-xs uppercase tracking-widest">QR Codes — {shopName}</h3>
        <button onClick={onClose} className="text-stone-600 hover:text-stone-400 text-xs">Close ✕</button>
      </div>

      {loading ? (
        <p className="text-stone-600 text-xs">Loading…</p>
      ) : (
        <>
          {!activeQr && (
            <div className="mb-3">
              <p className="text-stone-500 text-xs mb-2">No active QR code. Generate one to link customers directly to this shop.</p>
              <button onClick={generate} disabled={generating} className="bg-amber-700 hover:bg-amber-600 text-white text-xs px-4 py-2 rounded-lg transition-colors disabled:opacity-60">
                {generating ? 'Generating…' : 'Generate QR Code'}
              </button>
            </div>
          )}

          {qrCodes.map((qr) => (
            <div key={qr.id} className={`border rounded-lg px-4 py-3 mb-2 ${qr.active ? 'border-amber-800 bg-amber-950/20' : 'border-stone-800 opacity-50'}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs font-medium ${qr.active ? 'text-amber-400' : 'text-stone-500'}`}>
                      {qr.active ? '● Active' : '○ Revoked'}
                    </span>
                    <span className="text-stone-600 text-xs">Scans: {qr.scan_count}</span>
                  </div>
                  <p className="text-stone-400 text-xs font-mono truncate">{qr.destination_url}</p>
                </div>
                {qr.active && (
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <button onClick={() => copyLink(qr.destination_url, qr.id)} className="text-xs text-stone-400 border border-stone-700 px-2 py-1 rounded hover:text-white transition-colors">
                      {copied === qr.id ? '✓ Copied' : 'Copy Link'}
                    </button>
                    <button onClick={() => regenerate(qr.id)} className="text-xs text-stone-400 border border-stone-700 px-2 py-1 rounded hover:text-amber-400 transition-colors">
                      Regenerate
                    </button>
                    <button onClick={() => revoke(qr.id)} className="text-xs text-red-400 border border-red-900 px-2 py-1 rounded hover:bg-red-950/30 transition-colors">
                      Revoke
                    </button>
                  </div>
                )}
              </div>
              {qr.active && (
                <div className="mt-2 bg-white rounded-lg p-2 inline-block">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(qr.destination_url)}`}
                    alt={`QR code for ${shopName}`}
                    width={120}
                    height={120}
                  />
                </div>
              )}
            </div>
          ))}

          {activeQr && (
            <button onClick={generate} disabled={generating} className="text-xs text-stone-500 border border-stone-700 px-3 py-1.5 rounded hover:text-white transition-colors mt-1">
              {generating ? 'Generating…' : '+ New QR Code'}
            </button>
          )}
        </>
      )}
    </div>
  );
}

// ---- Variants Panel ----
function VariantsPanel({ productId, productName, onClose }: { productId: string; productName: string; onClose: () => void }) {
  const [variants, setVariants] = useState<Array<{ id: string; variant_name: string; size?: string; color?: string; sku?: string; price_override?: number; active: boolean }>>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ variant_name: '', size: '', color: '', sku: '', price_override: '' });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch(`/api/admin/shop/variants?productId=${productId}`);
    const data = await res.json();
    setVariants(data?.variants ?? []);
    setLoading(false);
  }, [productId]);

  useEffect(() => { load(); }, [load]);

  const addVariant = async () => {
    if (!form.variant_name) return;
    setSaving(true);
    await fetch('/api/admin/shop/variants', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        product_id: productId,
        variant_name: form.variant_name,
        size: form.size || null,
        color: form.color || null,
        sku: form.sku || null,
        price_override: form.price_override ? Number(form.price_override) : null,
      }),
    });
    setForm({ variant_name: '', size: '', color: '', sku: '', price_override: '' });
    await load();
    setSaving(false);
  };

  const deleteVariant = async (id: string) => {
    await fetch(`/api/admin/shop/variants?id=${id}`, { method: 'DELETE' });
    await load();
  };

  const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

  return (
    <div className="bg-stone-900 border border-stone-700 rounded-xl px-4 py-4 mt-2">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-stone-300 text-xs font-semibold">Variants — {productName}</h4>
        <button onClick={onClose} className="text-stone-600 hover:text-stone-400 text-xs">Close ✕</button>
      </div>

      {loading ? (
        <p className="text-stone-600 text-xs">Loading…</p>
      ) : (
        <>
          {variants.length === 0 ? (
            <p className="text-stone-600 text-xs mb-3">No variants yet. Add sizes/colors below.</p>
          ) : (
            <div className="space-y-1.5 mb-3">
              {variants.map((v) => (
                <div key={v.id} className="flex items-center gap-2 bg-stone-950 border border-stone-800 rounded-lg px-3 py-2">
                  <span className="text-white text-xs font-medium">{v.variant_name}</span>
                  {v.size && <span className="text-stone-500 text-xs">Size: {v.size}</span>}
                  {v.color && <span className="text-stone-500 text-xs">Color: {v.color}</span>}
                  {v.price_override && <span className="text-stone-400 text-xs">₹{v.price_override}</span>}
                  {v.sku && <span className="text-stone-600 text-xs">SKU: {v.sku}</span>}
                  <button onClick={() => deleteVariant(v.id)} className="ml-auto text-stone-600 hover:text-red-400 text-xs transition-colors">✕</button>
                </div>
              ))}
            </div>
          )}

          <div className="border-t border-stone-800 pt-3">
            <p className="text-stone-500 text-xs mb-2">Add Variant</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-2">
              <input
                value={form.variant_name} onChange={(e) => setForm((p) => ({ ...p, variant_name: e.target.value }))}
                placeholder="Name (e.g. M / Black) *"
                className="bg-stone-800 border border-stone-700 text-stone-200 text-xs rounded px-2.5 py-1.5 focus:outline-none focus:border-stone-500 col-span-2 sm:col-span-1"
              />
              <select
                value={form.size} onChange={(e) => setForm((p) => ({ ...p, size: e.target.value }))}
                className="bg-stone-800 border border-stone-700 text-stone-200 text-xs rounded px-2.5 py-1.5 focus:outline-none focus:border-stone-500"
              >
                <option value="">Size (optional)</option>
                {SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <input
                value={form.color} onChange={(e) => setForm((p) => ({ ...p, color: e.target.value }))}
                placeholder="Color (optional)"
                className="bg-stone-800 border border-stone-700 text-stone-200 text-xs rounded px-2.5 py-1.5 focus:outline-none focus:border-stone-500"
              />
              <input
                value={form.price_override} onChange={(e) => setForm((p) => ({ ...p, price_override: e.target.value }))}
                placeholder="Price override (₹)"
                type="number"
                className="bg-stone-800 border border-stone-700 text-stone-200 text-xs rounded px-2.5 py-1.5 focus:outline-none focus:border-stone-500"
              />
              <input
                value={form.sku} onChange={(e) => setForm((p) => ({ ...p, sku: e.target.value }))}
                placeholder="SKU (optional)"
                className="bg-stone-800 border border-stone-700 text-stone-200 text-xs rounded px-2.5 py-1.5 focus:outline-none focus:border-stone-500"
              />
            </div>
            <button
              onClick={addVariant}
              disabled={saving || !form.variant_name}
              className="bg-amber-700 hover:bg-amber-600 text-white text-xs px-4 py-1.5 rounded-lg transition-colors disabled:opacity-60"
            >
              {saving ? 'Adding…' : 'Add Variant'}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// ---- Create Catalog Modal ----
function CreateCatalogModal({ shopId, onClose, onCreated }: { shopId: string; onClose: () => void; onCreated: (shopId: string) => void }) {
  const [form, setForm] = useState({
    name: '', slug: '', description: '', cover_image_url: '', display_order: '0', active: false,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((p) => ({
      ...p,
      [name]: value,
      ...(name === 'name' && !p.slug
        ? { slug: value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') }
        : {}),
    }));
  };

  const submit = async () => {
    if (!form.name || !form.slug) { setError('Catalog name and slug are required'); return; }
    setSaving(true);
    const res = await fetch('/api/admin/shop/catalogs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        shop_id: shopId,
        name: form.name,
        slug: form.slug,
        description: form.description || null,
        cover_image_url: form.cover_image_url || null,
        display_order: Number(form.display_order) || 0,
        active: form.active,
      }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error ?? 'Failed to create catalog'); setSaving(false); return; }
    onCreated(shopId);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div className="relative bg-stone-900 border border-stone-700 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-white font-semibold text-base">Add Catalog</h2>
          <button onClick={onClose} className="text-stone-500 hover:text-white text-lg">✕</button>
        </div>

        {error && <div className="bg-red-950/50 border border-red-800 rounded-lg px-3 py-2 text-red-400 text-xs mb-4">{error}</div>}

        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-stone-400 text-xs block mb-1">Catalog Name *</label>
              <input
                name="name" value={form.name} onChange={handleChange}
                placeholder="Good Food Good People"
                className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500"
              />
            </div>
            <div>
              <label className="text-stone-400 text-xs block mb-1">Slug * (URL)</label>
              <input
                name="slug" value={form.slug} onChange={handleChange}
                placeholder="good-food-good-people"
                className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500 font-mono"
              />
            </div>
          </div>
          <div>
            <label className="text-stone-400 text-xs block mb-1">Description</label>
            <textarea
              name="description" value={form.description} onChange={handleChange}
              rows={3}
              placeholder="Merchandise inspired by the food, people and local character…"
              className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500 resize-none"
            />
          </div>
          <div>
            <label className="text-stone-400 text-xs block mb-1">Cover Image URL</label>
            <input
              name="cover_image_url" value={form.cover_image_url} onChange={handleChange}
              placeholder="https://…"
              className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-3 items-end">
            <div>
              <label className="text-stone-400 text-xs block mb-1">Display Order</label>
              <input
                name="display_order" value={form.display_order} onChange={handleChange}
                type="number" min="0"
                className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500"
              />
            </div>
            <div>
              <label className="text-stone-400 text-xs block mb-1">Status</label>
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, active: !p.active }))}
                className={`w-full text-sm py-2 rounded-lg border transition-colors ${form.active ? 'bg-emerald-950/30 border-emerald-800 text-emerald-400' : 'bg-amber-950/30 border-amber-800 text-amber-400'}`}
              >
                {form.active ? 'Active' : 'Draft'}
              </button>
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-5">
          <button onClick={onClose} className="flex-1 bg-stone-800 hover:bg-stone-700 text-stone-300 text-sm py-2.5 rounded-xl transition-colors">Cancel</button>
          <button onClick={submit} disabled={saving} className="flex-1 bg-amber-700 hover:bg-amber-600 text-white text-sm py-2.5 rounded-xl transition-colors disabled:opacity-60">
            {saving ? 'Creating…' : 'Create Catalog'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ---- Edit Catalog Modal ----
function EditCatalogModal({ catalog, onClose, onSaved }: { catalog: Catalog; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({
    name: catalog.name,
    slug: catalog.slug,
    description: catalog.description ?? '',
    cover_image_url: catalog.cover_image_url ?? '',
    display_order: String(catalog.display_order),
    active: catalog.active,
  });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
  };

  const submit = async () => {
    if (!form.name || !form.slug) { setError('Name and slug are required'); return; }
    setSaving(true);
    const res = await fetch('/api/admin/shop/catalogs', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: catalog.id,
        name: form.name,
        slug: form.slug,
        description: form.description || null,
        cover_image_url: form.cover_image_url || null,
        display_order: Number(form.display_order) || 0,
        active: form.active,
      }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error ?? 'Failed to update catalog'); setSaving(false); return; }
    onSaved();
  };

  const handleDelete = async () => {
    if (!confirm('Delete this catalog? This cannot be undone if no products are attached.')) return;
    setDeleting(true);
    const res = await fetch('/api/admin/shop/catalogs', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: catalog.id, action: 'delete' }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error ?? 'Cannot delete catalog'); setDeleting(false); return; }
    onSaved();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div className="relative bg-stone-900 border border-stone-700 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-white font-semibold text-base">Edit Catalog</h2>
          <button onClick={onClose} className="text-stone-500 hover:text-white text-lg">✕</button>
        </div>

        {error && <div className="bg-red-950/50 border border-red-800 rounded-lg px-3 py-2 text-red-400 text-xs mb-4">{error}</div>}

        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-stone-400 text-xs block mb-1">Catalog Name *</label>
              <input
                name="name" value={form.name} onChange={handleChange}
                className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500"
              />
            </div>
            <div>
              <label className="text-stone-400 text-xs block mb-1">Slug *</label>
              <input
                name="slug" value={form.slug} onChange={handleChange}
                className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500 font-mono"
              />
            </div>
          </div>
          <div>
            <label className="text-stone-400 text-xs block mb-1">Description</label>
            <textarea
              name="description" value={form.description} onChange={handleChange}
              rows={3}
              className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500 resize-none"
            />
          </div>
          <div>
            <label className="text-stone-400 text-xs block mb-1">Cover Image URL</label>
            <input
              name="cover_image_url" value={form.cover_image_url} onChange={handleChange}
              placeholder="https://…"
              className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-3 items-end">
            <div>
              <label className="text-stone-400 text-xs block mb-1">Display Order</label>
              <input
                name="display_order" value={form.display_order} onChange={handleChange}
                type="number" min="0"
                className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500"
              />
            </div>
            <div>
              <label className="text-stone-400 text-xs block mb-1">Status</label>
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, active: !p.active }))}
                className={`w-full text-sm py-2 rounded-lg border transition-colors ${form.active ? 'bg-emerald-950/30 border-emerald-800 text-emerald-400' : 'bg-amber-950/30 border-amber-800 text-amber-400'}`}
              >
                {form.active ? 'Active' : 'Draft'}
              </button>
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-5">
          <button
            onClick={handleDelete}
            disabled={deleting || saving}
            className="bg-stone-800 hover:bg-red-950/50 text-stone-500 hover:text-red-400 text-sm px-4 py-2.5 rounded-xl border border-stone-700 hover:border-red-900 transition-colors disabled:opacity-60"
          >
            {deleting ? 'Checking…' : 'Delete'}
          </button>
          <button onClick={onClose} className="flex-1 bg-stone-800 hover:bg-stone-700 text-stone-300 text-sm py-2.5 rounded-xl transition-colors">Cancel</button>
          <button onClick={submit} disabled={saving} className="flex-1 bg-amber-700 hover:bg-amber-600 text-white text-sm py-2.5 rounded-xl transition-colors disabled:opacity-60">
            {saving ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ---- Create Shop Modal ----
function CreateShopModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [form, setForm] = useState({
    name: '', slug: '', short_description: '', tagline: '', story: '', heritage: '',
    location: '', founded_year: '', owner_name: '', owner_story: '', story_attribution: '',
    cover_image_url: '', image_url: '', linked_experience_slug: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((p) => ({
      ...p,
      [name]: value,
      ...(name === 'name' && !p.slug ? { slug: value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') } : {}),
    }));
  };

  const submit = async () => {
    if (!form.name || !form.slug) { setError('Name and slug are required'); return; }
    setSaving(true);
    const res = await fetch('/api/admin/shop/shops', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, founded_year: form.founded_year ? Number(form.founded_year) : null }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error ?? 'Failed to create shop'); setSaving(false); return; }
    onCreated();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div className="relative bg-stone-900 border border-stone-700 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-white font-semibold text-base">Create Heritage Shop / Story</h2>
          <button onClick={onClose} className="text-stone-500 hover:text-white text-lg">✕</button>
        </div>

        {error && <div className="bg-red-950/50 border border-red-800 rounded-lg px-3 py-2 text-red-400 text-xs mb-4">{error}</div>}

        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-stone-400 text-xs block mb-1">Shop Name *</label>
              <input name="name" value={form.name} onChange={handleChange} placeholder="ABC Stores" className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500" />
            </div>
            <div>
              <label className="text-stone-400 text-xs block mb-1">Slug * (URL)</label>
              <input name="slug" value={form.slug} onChange={handleChange} placeholder="abc-stores" className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500 font-mono" />
            </div>
          </div>
          <div>
            <label className="text-stone-400 text-xs block mb-1">Short Description</label>
            <input name="short_description" value={form.short_description} onChange={handleChange} placeholder="One-line description" className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500" />
          </div>
          <div>
            <label className="text-stone-400 text-xs block mb-1">Story (intro paragraph)</label>
            <textarea name="story" value={form.story} onChange={handleChange} rows={3} placeholder="Brief story shown on the shop card and hero…" className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500 resize-none" />
          </div>
          <div>
            <label className="text-stone-400 text-xs block mb-1">Full Heritage / History</label>
            <textarea name="heritage" value={form.heritage} onChange={handleChange} rows={4} placeholder="Full heritage story shown on the shop page…" className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500 resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-stone-400 text-xs block mb-1">Location</label>
              <input name="location" value={form.location} onChange={handleChange} placeholder="Alleppey, Kerala" className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500" />
            </div>
            <div>
              <label className="text-stone-400 text-xs block mb-1">Founded Year</label>
              <input name="founded_year" value={form.founded_year} onChange={handleChange} type="number" placeholder="1952" className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-stone-400 text-xs block mb-1">Owner / Artisan Name</label>
              <input name="owner_name" value={form.owner_name} onChange={handleChange} placeholder="Name" className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500" />
            </div>
            <div>
              <label className="text-stone-400 text-xs block mb-1">Story Attribution</label>
              <input name="story_attribution" value={form.story_attribution} onChange={handleChange} placeholder="Source / credit" className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500" />
            </div>
          </div>
          <div>
            <label className="text-stone-400 text-xs block mb-1">Cover Image URL</label>
            <input name="cover_image_url" value={form.cover_image_url} onChange={handleChange} placeholder="https://…" className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500" />
          </div>
        </div>

        <div className="flex gap-3 mt-5">
          <button onClick={onClose} className="flex-1 bg-stone-800 hover:bg-stone-700 text-stone-300 text-sm py-2.5 rounded-xl transition-colors">Cancel</button>
          <button onClick={submit} disabled={saving} className="flex-1 bg-amber-700 hover:bg-amber-600 text-white text-sm py-2.5 rounded-xl transition-colors disabled:opacity-60">
            {saving ? 'Creating…' : 'Create Shop'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ---- Create Product Modal ----
function CreateProductModal({ shopId, onClose, onCreated }: { shopId: string; onClose: () => void; onCreated: () => void }) {
  const [form, setForm] = useState({
    name: '', slug: '', description: '', story_context: '', heritage_note: '',
    base_price: '', selling_price: '', product_type: 'other', sku: '',
    mockup_url: '', design_front_url: '', design_back_url: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((p) => ({
      ...p,
      [name]: value,
      ...(name === 'name' && !p.slug ? { slug: value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') } : {}),
    }));
  };

  const submit = async () => {
    if (!form.name) { setError('Product name is required'); return; }
    setSaving(true);
    const res = await fetch('/api/admin/shop/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        shop_id: shopId,
        ...form,
        base_price: Number(form.base_price ?? 0),
        selling_price: Number(form.selling_price || form.base_price || 0),
        product_status: 'draft',
      }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error ?? 'Failed to create product'); setSaving(false); return; }
    onCreated();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div className="relative bg-stone-900 border border-stone-700 rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-white font-semibold text-base">Create Product</h2>
          <button onClick={onClose} className="text-stone-500 hover:text-white text-lg">✕</button>
        </div>

        {error && <div className="bg-red-950/50 border border-red-800 rounded-lg px-3 py-2 text-red-400 text-xs mb-4">{error}</div>}

        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-stone-400 text-xs block mb-1">Product Name *</label>
              <input name="name" value={form.name} onChange={handleChange} placeholder="Heritage T-Shirt" className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500" />
            </div>
            <div>
              <label className="text-stone-400 text-xs block mb-1">Product Type</label>
              <select name="product_type" value={form.product_type} onChange={handleChange} className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500">
                <option value="t_shirt">T-Shirt</option>
                <option value="tote_bag">Tote Bag</option>
                <option value="poster">Poster</option>
                <option value="mug">Mug</option>
                <option value="cap">Cap</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-stone-400 text-xs block mb-1">Description</label>
            <textarea name="description" value={form.description} onChange={handleChange} rows={2} placeholder="Product description…" className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500 resize-none" />
          </div>
          <div>
            <label className="text-stone-400 text-xs block mb-1">Story / Context (shown on product card)</label>
            <textarea name="story_context" value={form.story_context} onChange={handleChange} rows={2} placeholder="The story behind this product…" className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500 resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-stone-400 text-xs block mb-1">Base Price (₹)</label>
              <input name="base_price" value={form.base_price} onChange={handleChange} type="number" placeholder="799" className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500" />
            </div>
            <div>
              <label className="text-stone-400 text-xs block mb-1">Selling Price (₹)</label>
              <input name="selling_price" value={form.selling_price} onChange={handleChange} type="number" placeholder="799" className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500" />
            </div>
          </div>
          <div>
            <label className="text-stone-400 text-xs block mb-1">Product Mockup URL</label>
            <input name="mockup_url" value={form.mockup_url} onChange={handleChange} placeholder="https://… (finished product image)" className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-stone-400 text-xs block mb-1">Design Front URL</label>
              <input name="design_front_url" value={form.design_front_url} onChange={handleChange} placeholder="https://…" className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500" />
            </div>
            <div>
              <label className="text-stone-400 text-xs block mb-1">Design Back URL</label>
              <input name="design_back_url" value={form.design_back_url} onChange={handleChange} placeholder="https://…" className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500" />
            </div>
          </div>
          <div>
            <label className="text-stone-400 text-xs block mb-1">SKU (optional)</label>
            <input name="sku" value={form.sku} onChange={handleChange} placeholder="ABC-TSHIRT-001" className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500 font-mono" />
          </div>
        </div>

        <p className="text-stone-600 text-xs mt-3">Product will be created as DRAFT. Publish it from the products list after adding variants.</p>

        <div className="flex gap-3 mt-4">
          <button onClick={onClose} className="flex-1 bg-stone-800 hover:bg-stone-700 text-stone-300 text-sm py-2.5 rounded-xl transition-colors">Cancel</button>
          <button onClick={submit} disabled={saving} className="flex-1 bg-amber-700 hover:bg-amber-600 text-white text-sm py-2.5 rounded-xl transition-colors disabled:opacity-60">
            {saving ? 'Creating…' : 'Create Product'}
          </button>
        </div>
      </div>
    </div>
  );
}
