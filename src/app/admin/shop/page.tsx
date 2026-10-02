'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';

interface Shop {
  id: string;
  name: string;
  slug: string;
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
  currency: string;
  category: string;
  active: boolean;
  stock_available: boolean;
}

interface ShopWithProducts extends Shop {
  products?: Product[];
  expanded?: boolean;
}

export default function AdminShopsPage() {
  const [shops, setShops] = useState<ShopWithProducts[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingShop, setEditingShop] = useState<Shop | null>(null);
  const [editingProduct, setEditingProduct] = useState<(Product & { shopId: string }) | null>(null);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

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

  const loadProducts = async (shopId: string) => {
    const res = await fetch(`/api/admin/shop/products?shopId=${shopId}`);
    const data = await res.json();
    setShops((prev) => prev.map((s) => s.id === shopId ? { ...s, products: data?.products ?? [], expanded: true } : s));
  };

  const toggleExpand = (shop: ShopWithProducts) => {
    if (shop.expanded) {
      setShops((prev) => prev.map((s) => s.id === shop.id ? { ...s, expanded: false } : s));
    } else {
      loadProducts(shop.id);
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

  const toggleProductActive = async (product: Product) => {
    setSaving(true);
    await fetch('/api/admin/shop/products', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: product.id, active: !product.active }),
    });
    const shop = shops.find((s) => s.id === product.shop_id);
    if (shop) await loadProducts(shop.id);
    setSaving(false);
  };

  const toggleProductStock = async (product: Product) => {
    setSaving(true);
    await fetch('/api/admin/shop/products', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: product.id, stock_available: !product.stock_available }),
    });
    const shop = shops.find((s) => s.id === product.shop_id);
    if (shop) await loadProducts(shop.id);
    setSaving(false);
  };

  return (
    <div className="max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-white text-xl font-semibold">Local Market — Shops</h1>
          <p className="text-stone-500 text-sm mt-0.5">Manage partner shops and their products</p>
        </div>
        <Link
          href="/admin/shop/orders"
          className="bg-stone-800 hover:bg-stone-700 text-stone-300 text-sm px-4 py-2 rounded-md transition-colors"
        >
          View Orders →
        </Link>
      </div>

      {successMsg && (
        <div className="bg-emerald-950/50 border border-emerald-800 rounded-lg px-4 py-3 text-emerald-400 text-sm mb-4">
          {successMsg}
        </div>
      )}

      {error && (
        <div className="bg-red-950/50 border border-red-800 rounded-lg px-4 py-3 text-red-400 text-sm mb-4">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-stone-500 text-sm">Loading…</div>
      ) : (
        <div className="space-y-4">
          {shops?.map((shop) => (
            <div key={shop?.id} className="bg-stone-900 border border-stone-800 rounded-xl overflow-hidden">
              {/* Shop header */}
              <div className="flex items-center gap-4 px-5 py-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-white font-medium text-sm">{shop?.name}</span>
                    {shop?.featured && (
                      <span className="text-xs bg-amber-900/50 text-amber-400 border border-amber-800 rounded-full px-2 py-0.5">Featured</span>
                    )}
                    <span className={`text-xs rounded-full px-2 py-0.5 ${shop?.active ? 'bg-emerald-950/50 text-emerald-400 border border-emerald-800' : 'bg-stone-800 text-stone-500 border border-stone-700'}`}>
                      {shop?.active ? 'Active' : 'Hidden'}
                    </span>
                  </div>
                  <p className="text-stone-500 text-xs mt-0.5">{shop?.location} {shop?.owner_name ? `· ${shop.owner_name}` : ''}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={() => toggleFeatured(shop)}
                    disabled={saving}
                    className="text-xs text-stone-500 hover:text-amber-400 transition-colors px-2 py-1 rounded border border-stone-700 hover:border-amber-800"
                  >
                    {shop?.featured ? 'Unfeature' : 'Feature'}
                  </button>
                  <button
                    onClick={() => toggleShopActive(shop)}
                    disabled={saving}
                    className={`text-xs px-2 py-1 rounded border transition-colors ${shop?.active ? 'text-stone-400 border-stone-700 hover:text-red-400 hover:border-red-800' : 'text-emerald-400 border-emerald-800 hover:bg-emerald-950/30'}`}
                  >
                    {shop?.active ? 'Hide' : 'Show'}
                  </button>
                  <a
                    href={`/shop/${shop?.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-stone-500 hover:text-white transition-colors px-2 py-1 rounded border border-stone-700"
                  >
                    View →
                  </a>
                  <button
                    onClick={() => toggleExpand(shop)}
                    className="text-xs text-stone-500 hover:text-white transition-colors px-2 py-1 rounded border border-stone-700"
                  >
                    {shop?.expanded ? 'Hide Products ▲' : 'Products ▼'}
                  </button>
                </div>
              </div>

              {/* Products */}
              {shop?.expanded && (
                <div className="border-t border-stone-800 px-5 py-4">
                  <h3 className="text-stone-400 text-xs uppercase tracking-widest mb-3">Products</h3>
                  {!shop?.products?.length ? (
                    <p className="text-stone-600 text-xs">No products found.</p>
                  ) : (
                    <div className="space-y-2">
                      {shop?.products?.map((product) => (
                        <div key={product?.id} className="flex items-center gap-3 bg-stone-950 border border-stone-800 rounded-lg px-4 py-2.5">
                          <div className="flex-1 min-w-0">
                            <span className="text-white text-xs font-medium">{product?.name}</span>
                            <span className="text-stone-500 text-xs ml-2">₹{Number(product?.price).toLocaleString('en-IN')}</span>
                            <span className="text-stone-600 text-xs ml-2 capitalize">{product?.category}</span>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <button
                              onClick={() => toggleProductStock(product)}
                              disabled={saving}
                              className={`text-xs px-2 py-0.5 rounded border transition-colors ${product?.stock_available ? 'text-emerald-400 border-emerald-800' : 'text-stone-500 border-stone-700'}`}
                            >
                              {product?.stock_available ? 'In Stock' : 'Out of Stock'}
                            </button>
                            <button
                              onClick={() => toggleProductActive(product)}
                              disabled={saving}
                              className={`text-xs px-2 py-0.5 rounded border transition-colors ${product?.active ? 'text-stone-400 border-stone-700 hover:text-red-400' : 'text-stone-600 border-stone-800 hover:text-emerald-400'}`}
                            >
                              {product?.active ? 'Hide' : 'Show'}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
