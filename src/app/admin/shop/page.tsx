'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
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
  catalog_id?: string;
  name: string;
  slug?: string;
  price: number;
  base_price?: number;
  selling_price?: number;
  compare_at_price?: number | null;
  currency: string;
  product_type?: string;
  category?: string;
  product_status?: string;
  active: boolean;
  featured: boolean;
  mockup_url?: string;
  sku?: string;
  variant_count?: number;
  display_order?: number;
}

interface Catalog {
  id: string;
  shop_id: string;
  name: string;
  slug: string;
  description?: string;
  display_heading?: string;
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

const PRODUCT_TYPES = [
  { value: 't_shirt', label: 'T-Shirt' },
  { value: 'oversized_t_shirt', label: 'Oversized T-Shirt' },
  { value: 'hoodie', label: 'Hoodie' },
  { value: 'tote_bag', label: 'Tote Bag' },
  { value: 'poster', label: 'Poster' },
  { value: 'mug', label: 'Mug' },
  { value: 'cap', label: 'Cap' },
  { value: 'bottle', label: 'Bottle' },
  { value: 'keychain', label: 'Keychain' },
  { value: 'sticker', label: 'Sticker' },
  { value: 'postcard', label: 'Postcard' },
  { value: 'merchandise_box', label: 'Merchandise Box' },
  { value: 'other', label: 'Other' },
];

const PRODUCT_CATEGORIES = [
  { value: 'textiles', label: 'Textiles' },
  { value: 'spices', label: 'Spices' },
  { value: 'handicrafts', label: 'Handicrafts' },
  { value: 'coir', label: 'Coir' },
  { value: 'pottery', label: 'Pottery' },
  { value: 'food', label: 'Food' },
  { value: 'art', label: 'Art' },
  { value: 'other', label: 'Other' },
];

const productTypeLabel: Record<string, string> = Object.fromEntries(PRODUCT_TYPES.map((t) => [t.value, t.label]));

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
  const [showCreateProduct, setShowCreateProduct] = useState<{ shopId: string; catalogId?: string } | null>(null);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [showVariants, setShowVariants] = useState<string | null>(null);
  const [showQR, setShowQR] = useState<string | null>(null);
  const [showCreateCatalog, setShowCreateCatalog] = useState<string | null>(null);
  const [editCatalog, setEditCatalog] = useState<Catalog | null>(null);

  const load = useCallback(async () => {
    try {
      // Use the browser Supabase client directly — avoids the unreliable
      // x-sb-token → middleware → server cookie bridge in iframe environments.
      // The authenticated admin session is available directly in the browser client.
      const { createClient } = await import('@/lib/supabase/client');
      const supabase = createClient();
      const { data: shops, error: sbError } = await supabase
        .from('shops')
        .select('id, name, slug, short_description, tagline, location, owner_name, active, featured, created_at')
        .order('featured', { ascending: false })
        .order('created_at', { ascending: true });
      if (sbError) throw new Error(sbError.message);
      setShops(shops ?? []);
    } catch (err) {
      setError('Unable to load shops. ' + (err instanceof Error ? err.message : ''));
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
    const labels: Record<string, string> = { active: 'activated', inactive: 'deactivated', draft: 'set to draft' };
    flash(`Product ${labels[status] ?? status}`);
  };

  const duplicateProduct = async (product: Product) => {
    setSaving(true);
    const res = await fetch('/api/admin/shop/products', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: product.id, action: 'duplicate' }),
    });
    const data = await res.json();
    if (!res.ok) { flash(`Error: ${data.error}`); setSaving(false); return; }
    const shop = shops.find((s) => s.id === product.shop_id);
    if (shop) await loadProducts(shop.id);
    setSaving(false);
    flash('Product duplicated!');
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
          <button onClick={() => setShowCreateShop(true)} className="mt-4 bg-amber-700 hover:bg-amber-600 text-white text-sm px-5 py-2 rounded-lg transition-colors">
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
                  <Link
                    href={`/admin/shop/${shop.id}/edit`}
                    className="text-xs text-white bg-amber-600 hover:bg-amber-500 transition-colors px-3 py-1.5 rounded-md border border-amber-500 font-semibold"
                  >
                    ✏ Edit
                  </Link>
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
                  <a href={`/shop/${shop.slug}?preview=admin`} target="_blank" rel="noopener noreferrer" className="text-xs text-amber-500 hover:text-amber-300 transition-colors px-2 py-1 rounded border border-amber-800 hover:border-amber-600">
                    Preview Store →
                  </a>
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
                <QRPanel shopId={shop.id} shopSlug={shop.slug} shopName={shop.name} shopLocation={shop.location} onClose={() => setShowQR(null)} />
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
                  onAddProductToCatalog={(catalogId) => setShowCreateProduct({ shopId: shop.id, catalogId })}
                  onEditProduct={(product) => setEditProduct(product)}
                  onSetProductStatus={setProductStatus}
                  onDuplicateProduct={duplicateProduct}
                  onShowVariants={(productId) => setShowVariants(showVariants === productId ? null : productId)}
                  showVariantsFor={showVariants}
                  saving={saving}
                />
              )}

              {/* Products Panel (shop-level, no catalog filter) */}
              {shop.expanded && (
                <div className="border-t border-stone-800 px-5 py-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-stone-400 text-xs uppercase tracking-widest">All Products — {shop.name}</h3>
                    <button
                      onClick={() => setShowCreateProduct({ shopId: shop.id })}
                      className="text-xs bg-amber-700 hover:bg-amber-600 text-white px-3 py-1.5 rounded-lg transition-colors"
                    >
                      + Add Product
                    </button>
                  </div>
                  {!shop.products?.length ? (
                    <p className="text-stone-600 text-xs">No products yet. Click &quot;+ Add Product&quot; to create one.</p>
                  ) : (
                    <ProductsTable
                      products={shop.products}
                      shopSlug={shop.slug}
                      onEdit={(product) => setEditProduct(product)}
                      onSetStatus={setProductStatus}
                      onDuplicate={duplicateProduct}
                      onShowVariants={(productId) => setShowVariants(showVariants === productId ? null : productId)}
                      showVariantsFor={showVariants}
                      saving={saving}
                      onRefresh={() => loadProducts(shop.id)}
                    />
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
          shopId={showCreateProduct.shopId}
          catalogId={showCreateProduct.catalogId}
          onClose={() => setShowCreateProduct(null)}
          onCreated={() => {
            const { shopId } = showCreateProduct;
            setShowCreateProduct(null);
            loadProducts(shopId);
            const shop = shops.find((s) => s.id === shopId);
            if (shop?.catalogsExpanded) loadCatalogs(shopId);
            flash('Product created!');
          }}
        />
      )}

      {/* Edit Product Modal */}
      {editProduct && (
        <EditProductModal
          product={editProduct}
          onClose={() => setEditProduct(null)}
          onSaved={() => {
            const shopId = editProduct.shop_id;
            setEditProduct(null);
            loadProducts(shopId);
            const shop = shops.find((s) => s.id === shopId);
            if (shop?.catalogsExpanded) loadCatalogs(shopId);
            flash('Product updated!');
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

// ---- Products Table ----
function ProductsTable({
  products,
  shopSlug,
  onEdit,
  onSetStatus,
  onDuplicate,
  onShowVariants,
  showVariantsFor,
  saving,
  onRefresh,
}: {
  products: Product[];
  shopSlug: string;
  onEdit: (product: Product) => void;
  onSetStatus: (product: Product, status: string) => void;
  onDuplicate: (product: Product) => void;
  onShowVariants: (productId: string) => void;
  showVariantsFor: string | null;
  saving: boolean;
  onRefresh: () => void;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs">
        <thead>
          <tr className="text-stone-500 border-b border-stone-800">
            <th className="text-left pb-2 font-normal">Product</th>
            <th className="text-left pb-2 font-normal">Type</th>
            <th className="text-right pb-2 font-normal pr-3">Selling Price</th>
            <th className="text-right pb-2 font-normal pr-3">Variants</th>
            <th className="text-left pb-2 font-normal">Status</th>
            <th className="text-left pb-2 font-normal">★</th>
            <th className="text-left pb-2 font-normal">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-800/50">
          {products.map((product) => (
            <>
              <tr key={product.id} className="group">
                <td className="py-2.5 pr-3">
                  <div>
                    <span className="text-white font-medium">{product.name}</span>
                  </div>
                  {product.slug && (
                    <span className="text-stone-600 font-mono text-xs">{product.slug}</span>
                  )}
                  {product.sku && (
                    <span className="text-stone-700 font-mono text-xs ml-2">{product.sku}</span>
                  )}
                </td>
                <td className="py-2.5 pr-3 text-stone-400">
                  {productTypeLabel[product.product_type ?? 'other'] ?? 'Other'}
                </td>
                <td className="py-2.5 pr-3 text-right">
                  <InlinePriceEditor
                    product={product}
                    onSaved={onRefresh}
                  />
                  {product.base_price && product.base_price > (product.selling_price ?? product.price) && (
                    <div className="text-stone-600 text-xs line-through text-right">
                      ₹{Number(product.base_price).toLocaleString('en-IN')}
                    </div>
                  )}
                </td>
                <td className="py-2.5 pr-3 text-right text-stone-400">
                  {product.variant_count ?? 0}
                </td>
                <td className="py-2.5 pr-3">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded border text-xs ${statusColors[product.product_status ?? 'draft'] ?? statusColors.draft}`}>
                    {product.product_status ?? 'draft'}
                  </span>
                </td>
                <td className="py-2.5 pr-3 text-center">
                  {product.featured ? <span className="text-amber-400">★</span> : <span className="text-stone-700">☆</span>}
                </td>
                <td className="py-2.5">
                  <div className="flex items-center gap-1 flex-wrap">
                    <button onClick={() => onEdit(product)} className="text-xs text-stone-400 border border-stone-700 px-2 py-0.5 rounded hover:text-white transition-colors">
                      Edit
                    </button>
                    <button onClick={() => onShowVariants(product.id)} className="text-xs text-stone-400 border border-stone-700 px-2 py-0.5 rounded hover:text-white transition-colors">
                      Variants
                    </button>
                    <button onClick={() => onDuplicate(product)} disabled={saving} className="text-xs text-stone-500 border border-stone-700 px-2 py-0.5 rounded hover:text-amber-400 transition-colors">
                      Dup
                    </button>
                    {product.product_status === 'draft' || product.product_status === 'inactive' ? (
                      <button onClick={() => onSetStatus(product, 'active')} disabled={saving} className="text-xs text-emerald-400 border border-emerald-800 px-2 py-0.5 rounded hover:bg-emerald-950/30 transition-colors">
                        Activate
                      </button>
                    ) : (
                      <button onClick={() => onSetStatus(product, 'inactive')} disabled={saving} className="text-xs text-stone-400 border border-stone-700 px-2 py-0.5 rounded hover:text-red-400 transition-colors">
                        Deactivate
                      </button>
                    )}
                    {product.product_status !== 'draft' && (
                      <button onClick={() => onSetStatus(product, 'draft')} disabled={saving} className="text-xs text-stone-600 border border-stone-800 px-2 py-0.5 rounded hover:text-stone-400 transition-colors">
                        Draft
                      </button>
                    )}
                    {product.slug && (
                      <a href={`/shop/${shopSlug}/product/${product.slug}?preview=admin`} target="_blank" rel="noopener noreferrer" className="text-xs text-amber-500 border border-amber-800 px-2 py-0.5 rounded hover:text-amber-300 transition-colors">
                        Preview
                      </a>
                    )}
                  </div>
                </td>
              </tr>
              {showVariantsFor === product.id && (
                <tr key={`variants-${product.id}`}>
                  <td colSpan={7} className="pb-3">
                    <VariantsPanel
                      productId={product.id}
                      productName={product.name}
                      basePrice={product.selling_price ?? product.price}
                      onClose={() => onShowVariants(product.id)}
                    />
                  </td>
                </tr>
              )}
            </>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ---- Inline Price Editor ----
function InlinePriceEditor({ product, onSaved }: { product: Product; onSaved: () => void }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(String(product.selling_price ?? product.price));
  const [saving, setSaving] = useState(false);

  const save = async () => {
    const num = Number(value);
    if (isNaN(num) || num < 0) return;
    setSaving(true);
    await fetch('/api/admin/shop/products', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      // Update selling_price (canonical) — API syncs price automatically
      body: JSON.stringify({ id: product.id, selling_price: num }),
    });
    setSaving(false);
    setEditing(false);
    onSaved();
  };

  if (editing) {
    return (
      <div className="flex items-center gap-1 justify-end">
        <span className="text-stone-500">₹</span>
        <input
          type="number"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') save(); if (e.key === 'Escape') setEditing(false); }}
          className="w-20 bg-stone-800 border border-amber-700 text-white text-xs rounded px-2 py-1 focus:outline-none"
          autoFocus
        />
        <button onClick={save} disabled={saving} className="text-emerald-400 text-xs hover:text-emerald-300">✓</button>
        <button onClick={() => setEditing(false)} className="text-stone-500 text-xs hover:text-white">✕</button>
      </div>
    );
  }

  return (
    <button
      onClick={() => { setValue(String(product.selling_price ?? product.price)); setEditing(true); }}
      className="text-stone-300 hover:text-amber-400 transition-colors group/price"
    >
      ₹{Number(product.selling_price ?? product.price).toLocaleString('en-IN')}
      <span className="ml-1 text-stone-600 group-hover/price:text-amber-600">✎</span>
    </button>
  );
}

// ---- Catalogs Panel (with product list per catalog) ----
function CatalogsPanel({
  shop,
  catalogs,
  onAddCatalog,
  onEditCatalog,
  onRefresh,
  onFlash,
  onAddProductToCatalog,
  onEditProduct,
  onSetProductStatus,
  onDuplicateProduct,
  onShowVariants,
  showVariantsFor,
  saving,
}: {
  shop: ShopWithProducts;
  catalogs: Catalog[];
  onAddCatalog: () => void;
  onEditCatalog: (catalog: Catalog) => void;
  onRefresh: () => void;
  onFlash: (msg: string) => void;
  onAddProductToCatalog: (catalogId: string) => void;
  onEditProduct: (product: Product) => void;
  onSetProductStatus: (product: Product, status: string) => void;
  onDuplicateProduct: (product: Product) => void;
  onShowVariants: (productId: string) => void;
  showVariantsFor: string | null;
  saving: boolean;
}) {
  const [toggling, setToggling] = useState<string | null>(null);
  const [expandedCatalog, setExpandedCatalog] = useState<string | null>(null);
  const [catalogProducts, setCatalogProducts] = useState<Record<string, Product[]>>({});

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

  const loadCatalogProducts = async (catalogId: string) => {
    const res = await fetch(`/api/admin/shop/products?shopId=${shop.id}&catalogId=${catalogId}`);
    const data = await res.json();
    setCatalogProducts((prev) => ({ ...prev, [catalogId]: data?.products ?? [] }));
  };

  const toggleCatalogExpand = async (catalogId: string) => {
    if (expandedCatalog === catalogId) {
      setExpandedCatalog(null);
    } else {
      setExpandedCatalog(catalogId);
      await loadCatalogProducts(catalogId);
    }
  };

  const refreshCatalogProducts = async (catalogId: string) => {
    await loadCatalogProducts(catalogId);
    onRefresh();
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
        <div className="space-y-2">
          {catalogs.map((catalog) => (
            <div key={catalog.id} className="border border-stone-800 rounded-xl overflow-hidden">
              {/* Catalog row */}
              <div className="flex items-center gap-3 px-4 py-3 bg-stone-900/50">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-white text-xs font-medium">{catalog.name}</span>
                    <span className="text-stone-600 font-mono text-xs">{catalog.slug}</span>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded border text-xs ${catalog.active ? 'text-emerald-400 border-emerald-800 bg-emerald-950/30' : 'text-amber-400 border-amber-800 bg-amber-950/30'}`}>
                      {catalog.active ? 'Active' : 'Draft'}
                    </span>
                  </div>
                  {catalog.description && (
                    <p className="text-stone-600 text-xs mt-0.5 truncate max-w-sm">{catalog.description}</p>
                  )}
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <span className="text-stone-500 text-xs">{catalog.product_count} products</span>
                  <button
                    onClick={() => onAddProductToCatalog(catalog.id)}
                    className="text-xs text-amber-400 border border-amber-800 px-2 py-0.5 rounded hover:bg-amber-950/30 transition-colors"
                  >
                    + Product
                  </button>
                  <button
                    onClick={() => toggleCatalogExpand(catalog.id)}
                    className="text-xs text-stone-400 border border-stone-700 px-2 py-0.5 rounded hover:text-white transition-colors"
                  >
                    {expandedCatalog === catalog.id ? 'Hide ▲' : 'Products ▼'}
                  </button>
                  <button
                    onClick={() => onEditCatalog(catalog)}
                    className="text-xs text-stone-400 border border-stone-700 px-2 py-0.5 rounded hover:text-white transition-colors"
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
              </div>

              {/* Catalog products */}
              {expandedCatalog === catalog.id && (
                <div className="border-t border-stone-800 px-4 py-3 bg-stone-950/30">
                  {!catalogProducts[catalog.id] ? (
                    <p className="text-stone-600 text-xs">Loading…</p>
                  ) : catalogProducts[catalog.id].length === 0 ? (
                    <p className="text-stone-600 text-xs">No products in this catalog yet.</p>
                  ) : (
                    <ProductsTable
                      products={catalogProducts[catalog.id]}
                      shopSlug={shop.slug}
                      onEdit={onEditProduct}
                      onSetStatus={(product, status) => {
                        onSetProductStatus(product, status);
                        setTimeout(() => refreshCatalogProducts(catalog.id), 500);
                      }}
                      onDuplicate={(product) => {
                        onDuplicateProduct(product);
                        setTimeout(() => refreshCatalogProducts(catalog.id), 500);
                      }}
                      onShowVariants={onShowVariants}
                      showVariantsFor={showVariantsFor}
                      saving={saving}
                      onRefresh={() => refreshCatalogProducts(catalog.id)}
                    />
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

// ---- QR Panel ----
const PRODUCTION_URL = 'https://www.hiddenroadtours.com';

interface QRRecord {
  id: string;
  token: string;
  destination_url: string;
  active: boolean;
  scan_count: number;
  created_at: string;
  revoked_at?: string | null;
  png_url?: string | null;
  svg_url?: string | null;
}

function QRPanel({ shopId, shopSlug, shopName, shopLocation, onClose }: { shopId: string; shopSlug: string; shopName: string; shopLocation?: string; onClose: () => void }) {
  const [activeQr, setActiveQr] = useState<QRRecord | null | undefined>(undefined); // undefined = loading
  const [generating, setGenerating] = useState(false);
  const [revoking, setRevoking] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [copied, setCopied] = useState('');
  const [genError, setGenError] = useState('');
  // Client-side generated QR data URL (for immediate display + download)
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [qrSvgString, setQrSvgString] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Generate QR image client-side using the qrcode library
  const generateQrImage = useCallback(async (qrUrl: string) => {
    try {
      const QRCode = (await import('qrcode')).default;
      const options = {
        errorCorrectionLevel: 'H' as const,
        margin: 2,
        width: 400,
        color: { dark: '#000000', light: '#ffffff' },
      };
      const dataUrl = await QRCode.toDataURL(qrUrl, options);
      const svgStr = await QRCode.toString(qrUrl, { ...options, type: 'svg' });
      setQrDataUrl(dataUrl);
      setQrSvgString(svgStr);
      return { dataUrl, svgStr };
    } catch (err) {
      console.error('QR image generation error:', err);
      return null;
    }
  }, []);

  const load = useCallback(async () => {
    try {
      const { createClient } = await import('@/lib/supabase/client');
      const supabase = createClient();
      const { data, error } = await supabase
        .from('shop_qr_codes')
        .select('id, shop_id, token, destination_url, active, scan_count, created_at, revoked_at, png_url, svg_url')
        .eq('shop_id', shopId)
        .eq('active', true)
        .is('revoked_at', null)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) {
        console.error('QR load error:', error.message);
        setActiveQr(null);
        return;
      }
      setActiveQr(data ?? null);
      // If QR exists, generate client-side image immediately
      if (data) {
        const qrUrl = `${PRODUCTION_URL}/qr/${data.token}`;
        await generateQrImage(qrUrl);
      }
    } catch (err) {
      console.error('QR load exception:', err);
      setActiveQr(null);
    }
  }, [shopId, generateQrImage]);

  useEffect(() => { load(); }, [load]);

  // Generate a cryptographically secure token client-side
  const generateToken = (): string => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const arr = new Uint8Array(10);
    crypto.getRandomValues(arr);
    let suffix = '';
    for (let i = 0; i < 10; i++) {
      suffix += chars[arr[i] % chars.length];
    }
    return `HRQ-${suffix}`;
  };

  // One-click generate: uses browser Supabase client directly
  // RLS enforces admin-only via JWT app_metadata.role = 'admin'
  const generate = async () => {
    setGenerating(true);
    setGenError('');
    try {
      const { createClient } = await import('@/lib/supabase/client');
      const supabase = createClient();

      // Verify admin session
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setGenError('Unable to generate QR — admin session expired. Please log in again.');
        return;
      }
      const meta = user.app_metadata as Record<string, string> | undefined;
      if (meta?.role !== 'admin') {
        setGenError('Unable to generate QR — not authorized.');
        return;
      }

      // Check if active QR already exists
      const { data: existing } = await supabase
        .from('shop_qr_codes')
        .select('id, shop_id, token, destination_url, active, scan_count, created_at, revoked_at, png_url, svg_url')
        .eq('shop_id', shopId)
        .eq('active', true)
        .is('revoked_at', null)
        .maybeSingle();

      if (existing) {
        setActiveQr(existing);
        const qrUrl = `${PRODUCTION_URL}/qr/${existing.token}`;
        await generateQrImage(qrUrl);
        return;
      }

      // Generate token with collision check
      let token = generateToken();
      for (let i = 0; i < 5; i++) {
        const { data: tokenCheck } = await supabase
          .from('shop_qr_codes')
          .select('id')
          .eq('token', token)
          .maybeSingle();
        if (!tokenCheck) break;
        token = generateToken();
      }

      const destinationUrl = `${PRODUCTION_URL}/shop/${shopSlug}`;
      const qrRedirectUrl = `${PRODUCTION_URL}/qr/${token}`;

      // Generate QR image client-side first
      const imgResult = await generateQrImage(qrRedirectUrl);

      // Try to upload to storage via server API (non-blocking — failure is OK)
      let pngUrl: string | null = null;
      let svgUrl: string | null = null;
      try {
        const uploadRes = await fetch('/api/admin/shop/qr', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ shopId, shopSlug, token, destinationUrl }),
        });
        if (uploadRes.ok) {
          const uploadData = await uploadRes.json();
          pngUrl = uploadData.qrCode?.png_url ?? null;
          svgUrl = uploadData.qrCode?.svg_url ?? null;
          // If server already created the record, use it
          if (uploadData.qrCode) {
            setActiveQr(uploadData.qrCode);
            return;
          }
        }
      } catch {
        // Storage upload failed — continue with client-side only
      }

      // Insert QR record directly via browser client (RLS enforces admin)
      const { data: newQr, error: insertError } = await supabase
        .from('shop_qr_codes')
        .insert({
          shop_id: shopId,
          token,
          destination_url: destinationUrl,
          active: true,
          scan_count: 0,
          png_url: pngUrl,
          svg_url: svgUrl,
        })
        .select('id, shop_id, token, destination_url, active, scan_count, created_at, revoked_at, png_url, svg_url')
        .single();

      if (insertError) {
        const reason = insertError.message.includes('permission denied')
          ? 'permission denied — ensure admin RLS migration has been applied'
          : insertError.message;
        setGenError(`Unable to generate QR — ${reason}.`);
        return;
      }

      setActiveQr(newQr);
      // Ensure QR image is generated if not already done
      if (!imgResult) {
        await generateQrImage(qrRedirectUrl);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'unknown error';
      setGenError(`Unable to generate QR — ${msg}.`);
    } finally {
      setGenerating(false);
    }
  };

  const revoke = async () => {
    if (!activeQr) return;
    if (!confirm('Revoke this QR code? Customers who scan it will see an unavailable message.')) return;
    setRevoking(true);
    try {
      const { createClient } = await import('@/lib/supabase/client');
      const supabase = createClient();
      await supabase
        .from('shop_qr_codes')
        .update({ active: false, revoked_at: new Date().toISOString() })
        .eq('id', activeQr.id);
      setActiveQr(null);
      setQrDataUrl(null);
      setQrSvgString(null);
    } finally {
      setRevoking(false);
    }
  };

  const regenerateQr = async () => {
    if (!activeQr) return;
    if (!confirm('Regenerate QR? The old QR code will stop working immediately.')) return;
    setRegenerating(true);
    setGenError('');
    try {
      const { createClient } = await import('@/lib/supabase/client');
      const supabase = createClient();

      // Revoke old
      await supabase
        .from('shop_qr_codes')
        .update({ active: false, revoked_at: new Date().toISOString() })
        .eq('id', activeQr.id);

      const newToken = generateToken();
      const destinationUrl = activeQr.destination_url;
      const qrRedirectUrl = `${PRODUCTION_URL}/qr/${newToken}`;

      // Generate new QR image client-side
      await generateQrImage(qrRedirectUrl);

      // Insert new record
      const { data: newQr, error: insertError } = await supabase
        .from('shop_qr_codes')
        .insert({
          shop_id: shopId,
          token: newToken,
          destination_url: destinationUrl,
          active: true,
          scan_count: 0,
          png_url: null,
          svg_url: null,
        })
        .select('id, shop_id, token, destination_url, active, scan_count, created_at, revoked_at, png_url, svg_url')
        .single();

      if (insertError) {
        setGenError(`Unable to regenerate QR — ${insertError.message}.`);
        return;
      }
      setActiveQr(newQr);
    } catch (err) {
      setGenError(`Unable to regenerate QR — ${err instanceof Error ? err.message : 'error'}.`);
    } finally {
      setRegenerating(false);
    }
  };

  const copyQrUrl = () => {
    if (!activeQr) return;
    const qrUrl = `${PRODUCTION_URL}/qr/${activeQr.token}`;
    navigator.clipboard.writeText(qrUrl).then(() => {
      setCopied('url');
      setTimeout(() => setCopied(''), 2000);
    });
  };

  // Download PNG from client-side generated data URL
  const downloadPng = () => {
    const src = qrDataUrl ?? activeQr?.png_url;
    if (!src) return;
    const a = document.createElement('a');
    a.href = src;
    a.download = `hidden-road-${shopSlug}-qr.png`;
    a.click();
  };

  // Download SVG from client-side generated SVG string
  const downloadSvg = () => {
    if (qrSvgString) {
      const blob = new Blob([qrSvgString], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `hidden-road-${shopSlug}-qr.svg`;
      a.click();
      URL.revokeObjectURL(url);
      return;
    }
    if (activeQr?.svg_url) {
      fetch(activeQr.svg_url)
        .then((r) => r.blob())
        .then((blob) => {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `hidden-road-${shopSlug}-qr.svg`;
          a.click();
          URL.revokeObjectURL(url);
        })
        .catch(() => window.open(activeQr.svg_url!, '_blank'));
    }
  };

  // QR image source: prefer client-side generated, fall back to storage URL, then external API
  const qrImageSrc = activeQr
    ? (qrDataUrl ?? activeQr.png_url ?? `https://api.qrserver.com/v1/create-qr-code/?size=300x300&ecc=H&data=${encodeURIComponent(`${PRODUCTION_URL}/qr/${activeQr.token}`)}`)
    : null;

  const hasPng = !!(qrDataUrl ?? activeQr?.png_url);
  const hasSvg = !!(qrSvgString ?? activeQr?.svg_url);
  const isLoading = activeQr === undefined;

  return (
    <div className="border-t border-stone-800 bg-stone-950 px-5 py-5">
      <canvas ref={canvasRef} style={{ display: 'none' }} />
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-stone-300 text-sm font-medium">QR Code</h3>
        <button onClick={onClose} className="text-stone-600 hover:text-stone-400 text-xs">✕ Close</button>
      </div>

      {isLoading ? (
        <p className="text-stone-600 text-xs py-4">Loading…</p>
      ) : activeQr === null ? (
        /* ── STATE 1: No active QR ── */
        <div className="flex flex-col sm:flex-row gap-6 items-start">
          {/* QR placeholder */}
          <div className="bg-stone-900 border border-stone-700 border-dashed rounded-xl flex items-center justify-center flex-shrink-0" style={{ width: 160, height: 160 }}>
            <div className="text-center">
              <div className="text-3xl opacity-20 mb-1">▦</div>
              <p className="text-stone-600 text-xs">No QR yet</p>
            </div>
          </div>

          {/* Info + generate */}
          <div className="flex-1">
            <p className="text-white text-sm font-medium mb-1">{shopName}</p>
            <p className="text-stone-500 text-xs mb-1">Destination</p>
            <p className="text-stone-400 text-xs font-mono mb-4">{PRODUCTION_URL}/shop/{shopSlug}</p>

            {genError && (
              <p className="text-red-400 text-xs mb-3 bg-red-950/30 border border-red-900 rounded-lg px-3 py-2">{genError}</p>
            )}

            <button
              onClick={generate}
              disabled={generating}
              className="bg-amber-700 hover:bg-amber-600 disabled:opacity-60 text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-colors flex items-center gap-2"
            >
              {generating ? (
                <>
                  <span className="inline-block w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Generating QR…
                </>
              ) : (
                '⬡ Generate QR'
              )}
            </button>
          </div>
        </div>
      ) : (
        /* ── STATE 2: Active QR exists ── */
        <div className="flex flex-col sm:flex-row gap-6 items-start">
          {/* Large QR preview */}
          <div className="bg-white rounded-xl p-3 flex-shrink-0 shadow-lg">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qrImageSrc!}
              alt={`QR code for ${shopName}`}
              width={180}
              height={180}
              className="block"
            />
          </div>

          {/* Info + actions */}
          <div className="flex-1 min-w-0">
            <p className="text-white text-sm font-medium mb-3">{shopName}</p>

            <div className="space-y-1 mb-4">
              <div>
                <p className="text-stone-500 text-xs">Destination</p>
                <p className="text-stone-400 text-xs font-mono truncate">{activeQr.destination_url}</p>
              </div>
              <div>
                <p className="text-stone-500 text-xs">QR URL</p>
                <p className="text-stone-400 text-xs font-mono truncate">{PRODUCTION_URL}/qr/{activeQr.token}</p>
              </div>
              <p className="text-stone-600 text-xs">Scans: {activeQr.scan_count}</p>
            </div>

            {genError && (
              <p className="text-red-400 text-xs mb-3 bg-red-950/30 border border-red-900 rounded-lg px-3 py-2">{genError}</p>
            )}

            {/* Primary actions */}
            <div className="flex flex-wrap gap-1.5 mb-2">
              {hasPng && (
                <button
                  onClick={downloadPng}
                  className="text-xs text-stone-300 border border-stone-700 px-3 py-1.5 rounded-lg hover:text-white hover:border-stone-500 transition-colors"
                >
                  ↓ Download PNG
                </button>
              )}
              {hasSvg && (
                <button
                  onClick={downloadSvg}
                  className="text-xs text-stone-300 border border-stone-700 px-3 py-1.5 rounded-lg hover:text-white hover:border-stone-500 transition-colors"
                >
                  ↓ Download SVG
                </button>
              )}
              <button
                onClick={copyQrUrl}
                className="text-xs text-stone-300 border border-stone-700 px-3 py-1.5 rounded-lg hover:text-white hover:border-stone-500 transition-colors"
              >
                {copied === 'url' ? '✓ Copied' : '🔗 Copy QR URL'}
              </button>
              <a
                href={`/shop/${shopSlug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-amber-400 border border-amber-800 px-3 py-1.5 rounded-lg hover:bg-amber-950/30 transition-colors"
              >
                ↗ Open Store
              </a>
              <a
                href={`/admin/shop/qr-card?shopId=${shopId}&shopName=${encodeURIComponent(shopName)}&shopLocation=${encodeURIComponent(shopLocation ?? 'Alleppey')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-stone-300 border border-stone-700 px-3 py-1.5 rounded-lg hover:text-white hover:border-stone-500 transition-colors"
              >
                🖨 Print QR
              </a>
            </div>

            {/* Secondary actions */}
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={regenerateQr}
                disabled={regenerating}
                className="text-xs text-stone-500 border border-stone-700 px-3 py-1.5 rounded-lg hover:text-amber-400 hover:border-amber-800 transition-colors disabled:opacity-50"
              >
                {regenerating ? 'Regenerating…' : '↺ Regenerate'}
              </button>
              <button
                onClick={revoke}
                disabled={revoking}
                className="text-xs text-red-400 border border-red-900 px-3 py-1.5 rounded-lg hover:bg-red-950/30 transition-colors disabled:opacity-50"
              >
                {revoking ? 'Revoking…' : 'Revoke'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ---- Variants Panel ----
function VariantsPanel({ productId, productName, basePrice, onClose }: { productId: string; productName: string; basePrice: number; onClose: () => void }) {
  const [variants, setVariants] = useState<Array<{ id: string; variant_name: string; size?: string; color?: string; sku?: string; price_override?: number | null; active: boolean }>>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ variant_name: '', size: '', color: '', sku: '', price_override: '' });
  const [saving, setSaving] = useState(false);
  const [editingPrice, setEditingPrice] = useState<string | null>(null);
  const [editPriceVal, setEditPriceVal] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    const res = await fetch(`/api/admin/shop/variants?productId=${productId}`);
    const data = await res.json();
    setVariants(data?.variants ?? []);
    setLoading(false);
  }, [productId]);

  useEffect(() => { load(); }, [load]);

  // Auto-generate variant name from size + color
  const autoVariantName = () => {
    if (form.color && form.size) return `${form.color} / ${form.size}`;
    if (form.color) return form.color;
    if (form.size) return form.size;
    return '';
  };

  const addVariant = async () => {
    const variantName = form.variant_name || autoVariantName();
    if (!variantName) { setError('Variant name, size, or color is required'); return; }
    setSaving(true);
    setError('');
    const res = await fetch('/api/admin/shop/variants', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        product_id: productId,
        variant_name: variantName,
        size: form.size || null,
        color: form.color || null,
        sku: form.sku || null,
        price_override: form.price_override ? Number(form.price_override) : null,
      }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error ?? 'Failed to add variant'); setSaving(false); return; }
    setForm({ variant_name: '', size: '', color: '', sku: '', price_override: '' });
    await load();
    setSaving(false);
  };

  const deleteVariant = async (id: string) => {
    await fetch(`/api/admin/shop/variants?id=${id}`, { method: 'DELETE' });
    await load();
  };

  const toggleVariantActive = async (v: { id: string; active: boolean }) => {
    await fetch('/api/admin/shop/variants', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: v.id, active: !v.active }),
    });
    await load();
  };

  const saveVariantPrice = async (id: string) => {
    const num = Number(editPriceVal);
    if (isNaN(num) || num < 0) return;
    await fetch('/api/admin/shop/variants', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      // Set to null if 0 (removes override, falls back to product selling_price)
      body: JSON.stringify({ id, price_override: num === 0 ? null : num }),
    });
    setEditingPrice(null);
    await load();
  };

  const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '2XL', '3XL'];

  return (
    <div className="bg-stone-900 border border-stone-700 rounded-xl px-4 py-4 mt-1">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h4 className="text-stone-300 text-xs font-semibold">Variants — {productName}</h4>
          <p className="text-stone-600 text-xs mt-0.5">Base price: ₹{Number(basePrice).toLocaleString('en-IN')} · Variants without price override inherit this price</p>
        </div>
        <button onClick={onClose} className="text-stone-600 hover:text-stone-400 text-xs">Close ✕</button>
      </div>

      {error && <div className="bg-red-950/50 border border-red-800 rounded px-3 py-1.5 text-red-400 text-xs mb-2">{error}</div>}

      {loading ? (
        <p className="text-stone-600 text-xs">Loading…</p>
      ) : (
        <>
          {variants.length === 0 ? (
            <p className="text-stone-600 text-xs mb-3">No variants yet. Add sizes/colors below.</p>
          ) : (
            <div className="overflow-x-auto mb-3">
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-stone-500 border-b border-stone-800">
                    <th className="text-left pb-1.5 font-normal">Variant</th>
                    <th className="text-left pb-1.5 font-normal">Size</th>
                    <th className="text-left pb-1.5 font-normal">Color</th>
                    <th className="text-right pb-1.5 font-normal pr-3">Price</th>
                    <th className="text-left pb-1.5 font-normal">SKU</th>
                    <th className="text-left pb-1.5 font-normal">Active</th>
                    <th className="text-left pb-1.5 font-normal"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-800/50">
                  {variants.map((v) => (
                    <tr key={v.id}>
                      <td className="py-2 pr-3 text-white font-medium">{v.variant_name}</td>
                      <td className="py-2 pr-3 text-stone-400">{v.size ?? '—'}</td>
                      <td className="py-2 pr-3 text-stone-400">{v.color ?? '—'}</td>
                      <td className="py-2 pr-3 text-right">
                        {editingPrice === v.id ? (
                          <div className="flex items-center gap-1 justify-end">
                            <span className="text-stone-500">₹</span>
                            <input
                              type="number"
                              value={editPriceVal}
                              onChange={(e) => setEditPriceVal(e.target.value)}
                              onKeyDown={(e) => { if (e.key === 'Enter') saveVariantPrice(v.id); if (e.key === 'Escape') setEditingPrice(null); }}
                              className="w-16 bg-stone-800 border border-amber-700 text-white text-xs rounded px-1.5 py-0.5 focus:outline-none"
                              autoFocus
                            />
                            <button onClick={() => saveVariantPrice(v.id)} className="text-emerald-400 text-xs">✓</button>
                            <button onClick={() => setEditingPrice(null)} className="text-stone-500 text-xs">✕</button>
                          </div>
                        ) : (
                          <button
                            onClick={() => { setEditingPrice(v.id); setEditPriceVal(String(v.price_override ?? '')); }}
                            className="text-stone-300 hover:text-amber-400 transition-colors"
                          >
                            {v.price_override != null
                              ? <span className="text-amber-300">₹{Number(v.price_override).toLocaleString('en-IN')} ✎</span>
                              : <span className="text-stone-500">₹{Number(basePrice).toLocaleString('en-IN')} (base) ✎</span>
                            }
                          </button>
                        )}
                      </td>
                      <td className="py-2 pr-3 text-stone-500 font-mono">{v.sku ?? '—'}</td>
                      <td className="py-2 pr-3">
                        <button
                          onClick={() => toggleVariantActive(v)}
                          className={`text-xs px-2 py-0.5 rounded border transition-colors ${v.active ? 'text-emerald-400 border-emerald-800' : 'text-stone-500 border-stone-700'}`}
                        >
                          {v.active ? '✓' : '○'}
                        </button>
                      </td>
                      <td className="py-2">
                        <button onClick={() => deleteVariant(v.id)} className="text-stone-600 hover:text-red-400 text-xs transition-colors">✕</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="text-stone-700 text-xs mt-1">Click a price to edit. Set to 0 to remove override and inherit base price.</p>
            </div>
          )}

          <div className="border-t border-stone-800 pt-3">
            <p className="text-stone-500 text-xs mb-2">Add Variant</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-2">
              <input
                value={form.variant_name} onChange={(e) => setForm((p) => ({ ...p, variant_name: e.target.value }))}
                placeholder="Name (auto from size+color)"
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
                placeholder="Color (e.g. Black)"
                className="bg-stone-800 border border-stone-700 text-stone-200 text-xs rounded px-2.5 py-1.5 focus:outline-none focus:border-stone-500"
              />
              <input
                value={form.price_override} onChange={(e) => setForm((p) => ({ ...p, price_override: e.target.value }))}
                placeholder="Price override ₹ (blank = base)"
                type="number"
                min="0"
                className="bg-stone-800 border border-stone-700 text-stone-200 text-xs rounded px-2.5 py-1.5 focus:outline-none focus:border-stone-500"
              />
              <input
                value={form.sku} onChange={(e) => setForm((p) => ({ ...p, sku: e.target.value }))}
                placeholder="SKU (auto-generated if blank)"
                className="bg-stone-800 border border-stone-700 text-stone-200 text-xs rounded px-2.5 py-1.5 focus:outline-none focus:border-stone-500 font-mono"
              />
            </div>
            <button
              onClick={addVariant}
              disabled={saving}
              className="bg-amber-700 hover:bg-amber-600 text-white text-xs px-4 py-1.5 rounded-lg transition-colors disabled:opacity-60"
            >
              {saving ? 'Adding…' : '+ Add Variant'}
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
              <input name="name" value={form.name} onChange={handleChange} placeholder="Good Food Good People" className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500" />
            </div>
            <div>
              <label className="text-stone-400 text-xs block mb-1">Slug * (URL)</label>
              <input name="slug" value={form.slug} onChange={handleChange} placeholder="good-food-good-people" className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500 font-mono" />
            </div>
          </div>
          <div>
            <label className="text-stone-400 text-xs block mb-1">Description</label>
            <textarea name="description" value={form.description} onChange={handleChange} rows={3} placeholder="Merchandise inspired by…" className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500 resize-none" />
          </div>
          <div>
            <label className="text-stone-400 text-xs block mb-1">Cover Image URL</label>
            <input name="cover_image_url" value={form.cover_image_url} onChange={handleChange} placeholder="https://…" className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500" />
          </div>
          <div className="grid grid-cols-2 gap-3 items-end">
            <div>
              <label className="text-stone-400 text-xs block mb-1">Display Order</label>
              <input name="display_order" value={form.display_order} onChange={handleChange} type="number" min="0" className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500" />
            </div>
            <div>
              <label className="text-stone-400 text-xs block mb-1">Status</label>
              <button type="button" onClick={() => setForm((p) => ({ ...p, active: !p.active }))} className={`w-full text-sm py-2 rounded-lg border transition-colors ${form.active ? 'bg-emerald-950/30 border-emerald-800 text-emerald-400' : 'bg-amber-950/30 border-amber-800 text-amber-400'}`}>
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
    display_heading: catalog.display_heading ?? '',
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
        display_heading: form.display_heading || null,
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
              <input name="name" value={form.name} onChange={handleChange} className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500" />
            </div>
            <div>
              <label className="text-stone-400 text-xs block mb-1">Slug *</label>
              <input name="slug" value={form.slug} onChange={handleChange} className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500 font-mono" />
            </div>
          </div>
          <div>
            <label className="text-stone-400 text-xs block mb-1">Collection Heading</label>
            <input name="display_heading" value={form.display_heading} onChange={handleChange} placeholder="e.g. Take the Story Home (leave blank to use Catalog Name)" className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500" />
            <p className="text-stone-600 text-xs mt-0.5">Displayed as the heading on the storefront collection section</p>
          </div>
          <div>
            <label className="text-stone-400 text-xs block mb-1">Description</label>
            <textarea name="description" value={form.description} onChange={handleChange} rows={3} className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500 resize-none" />
          </div>
          <div>
            <label className="text-stone-400 text-xs block mb-1">Cover Image URL</label>
            <input name="cover_image_url" value={form.cover_image_url} onChange={handleChange} placeholder="https://…" className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500" />
          </div>
          <div className="grid grid-cols-2 gap-3 items-end">
            <div>
              <label className="text-stone-400 text-xs block mb-1">Display Order</label>
              <input name="display_order" value={form.display_order} onChange={handleChange} type="number" min="0" className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500" />
            </div>
            <div>
              <label className="text-stone-400 text-xs block mb-1">Status</label>
              <button type="button" onClick={() => setForm((p) => ({ ...p, active: !p.active }))} className={`w-full text-sm py-2 rounded-lg border transition-colors ${form.active ? 'bg-emerald-950/30 border-emerald-800 text-emerald-400' : 'bg-amber-950/30 border-amber-800 text-amber-400'}`}>
                {form.active ? 'Active' : 'Draft'}
              </button>
            </div>
          </div>
        </div>
        <div className="flex gap-3 mt-5">
          <button onClick={handleDelete} disabled={deleting || saving} className="bg-stone-800 hover:bg-red-950/50 text-stone-500 hover:text-red-400 text-sm px-4 py-2.5 rounded-xl border border-stone-700 hover:border-red-900 transition-colors disabled:opacity-60">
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
function CreateProductModal({ shopId, catalogId, onClose, onCreated }: { shopId: string; catalogId?: string; onClose: () => void; onCreated: () => void }) {
  const [form, setForm] = useState({
    name: '', slug: '', description: '', story_context: '',
    selling_price: '', base_price: '', compare_at_price: '',
    product_type: 't_shirt', category: 'textiles',
    sku: '', mockup_url: '', featured: false, display_order: '0',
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
    const sellingPrice = Number(form.selling_price);
    if (!form.selling_price || isNaN(sellingPrice) || sellingPrice < 0) { setError('Valid selling price is required (≥ 0)'); return; }
    const basePrice = form.base_price ? Number(form.base_price) : sellingPrice;
    if (isNaN(basePrice) || basePrice < 0) { setError('Base price cannot be negative'); return; }
    setSaving(true);
    const res = await fetch('/api/admin/shop/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        shop_id: shopId,
        catalog_id: catalogId || null,
        name: form.name,
        slug: form.slug || null,
        description: form.description || null,
        story_context: form.story_context || null,
        selling_price: sellingPrice,
        base_price: basePrice,
        compare_at_price: form.compare_at_price ? Number(form.compare_at_price) : null,
        product_type: form.product_type,
        category: form.category,
        product_status: 'draft',
        sku: form.sku || null,
        featured: form.featured,
        mockup_url: form.mockup_url || null,
        display_order: Number(form.display_order) || 0,
        currency: 'INR',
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
          <h2 className="text-white font-semibold text-base">Add Product</h2>
          <button onClick={onClose} className="text-stone-500 hover:text-white text-lg">✕</button>
        </div>
        {catalogId && (
          <div className="bg-amber-950/30 border border-amber-800 rounded-lg px-3 py-2 text-amber-400 text-xs mb-4">
            This product will be added to the selected catalog.
          </div>
        )}
        {error && <div className="bg-red-950/50 border border-red-800 rounded-lg px-3 py-2 text-red-400 text-xs mb-4">{error}</div>}
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-stone-400 text-xs block mb-1">Product Name *</label>
              <input name="name" value={form.name} onChange={handleChange} placeholder="Good Food Good People T-Shirt" className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500" />
            </div>
            <div>
              <label className="text-stone-400 text-xs block mb-1">Product Type</label>
              <select name="product_type" value={form.product_type} onChange={handleChange} className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500">
                {PRODUCT_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-stone-400 text-xs block mb-1">Slug (auto-generated if blank)</label>
              <input name="slug" value={form.slug} onChange={handleChange} placeholder="good-food-good-people-t-shirt" className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500 font-mono" />
            </div>
            <div>
              <label className="text-stone-400 text-xs block mb-1">Category</label>
              <select name="category" value={form.category} onChange={handleChange} className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500">
                {PRODUCT_CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="text-stone-400 text-xs block mb-1">Description</label>
            <textarea name="description" value={form.description} onChange={handleChange} rows={2} placeholder="Premium cotton T-shirt inspired by…" className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500 resize-none" />
          </div>
          <div>
            <label className="text-stone-400 text-xs block mb-1">Story / Context</label>
            <textarea name="story_context" value={form.story_context} onChange={handleChange} rows={2} placeholder="The story behind this product…" className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500 resize-none" />
          </div>

          {/* Pricing section */}
          <div className="bg-stone-800/50 border border-stone-700 rounded-xl p-3">
            <p className="text-stone-400 text-xs font-semibold mb-2 uppercase tracking-wider">Pricing</p>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-stone-400 text-xs block mb-1">Selling Price ₹ *</label>
                <input name="selling_price" value={form.selling_price} onChange={handleChange} type="number" min="0" placeholder="699" className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-amber-700" />
                <p className="text-stone-600 text-xs mt-0.5">Customer pays this</p>
              </div>
              <div>
                <label className="text-stone-400 text-xs block mb-1">Base Price ₹</label>
                <input name="base_price" value={form.base_price} onChange={handleChange} type="number" min="0" placeholder="899 (optional)" className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500" />
                <p className="text-stone-600 text-xs mt-0.5">Cost reference</p>
              </div>
              <div>
                <label className="text-stone-400 text-xs block mb-1">Compare-at ₹</label>
                <input name="compare_at_price" value={form.compare_at_price} onChange={handleChange} type="number" min="0" placeholder="899 (optional)" className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500" />
                <p className="text-stone-600 text-xs mt-0.5">Shown as strikethrough</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-stone-400 text-xs block mb-1">Product SKU</label>
              <input name="sku" value={form.sku} onChange={handleChange} placeholder="SH-GFGP-001" className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500 font-mono" />
            </div>
            <div>
              <label className="text-stone-400 text-xs block mb-1">Product Image URL</label>
              <input name="mockup_url" value={form.mockup_url} onChange={handleChange} placeholder="https://…" className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 items-end">
            <div>
              <label className="text-stone-400 text-xs block mb-1">Display Order</label>
              <input name="display_order" value={form.display_order} onChange={handleChange} type="number" min="0" className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500" />
            </div>
            <div>
              <label className="text-stone-400 text-xs block mb-1">Featured</label>
              <button type="button" onClick={() => setForm((p) => ({ ...p, featured: !p.featured }))} className={`w-full text-sm py-2 rounded-lg border transition-colors ${form.featured ? 'bg-amber-950/30 border-amber-800 text-amber-400' : 'bg-stone-800 border-stone-700 text-stone-500'}`}>
                {form.featured ? '★ Featured' : '☆ Not Featured'}
              </button>
            </div>
          </div>
        </div>
        <p className="text-stone-600 text-xs mt-3">Product will be created as DRAFT. Activate it after adding variants.</p>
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

// ---- Edit Product Modal ----
function EditProductModal({ product, onClose, onSaved }: { product: Product; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({
    name: product.name,
    slug: product.slug ?? '',
    description: '',
    story_context: '',
    selling_price: String(product.selling_price ?? product.price),
    base_price: String(product.base_price ?? product.selling_price ?? product.price),
    compare_at_price: product.compare_at_price ? String(product.compare_at_price) : '',
    product_type: product.product_type ?? 't_shirt',
    category: product.category ?? 'textiles',
    product_status: product.product_status ?? 'draft',
    featured: product.featured,
    mockup_url: '',
    sku: product.sku ?? '',
    display_order: String(product.display_order ?? 0),
  });
  const [loadingProduct, setLoadingProduct] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`/api/admin/shop/products?productId=${product.id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.product) {
          const p = data.product;
          setForm({
            name: p.name,
            slug: p.slug ?? '',
            description: p.description ?? '',
            story_context: p.story_context ?? '',
            selling_price: String(p.selling_price ?? p.price),
            base_price: String(p.base_price ?? p.selling_price ?? p.price),
            compare_at_price: p.compare_at_price ? String(p.compare_at_price) : '',
            product_type: p.product_type ?? 't_shirt',
            category: p.category ?? 'textiles',
            product_status: p.product_status ?? 'draft',
            featured: p.featured ?? false,
            mockup_url: p.mockup_url ?? '',
            sku: p.sku ?? '',
            display_order: String(p.display_order ?? p.sort_order ?? 0),
          });
        }
        setLoadingProduct(false);
      });
  }, [product.id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
  };

  const submit = async () => {
    if (!form.name) { setError('Product name is required'); return; }
    const sellingPrice = Number(form.selling_price);
    if (isNaN(sellingPrice) || sellingPrice < 0) { setError('Selling price cannot be negative'); return; }
    const basePrice = form.base_price ? Number(form.base_price) : sellingPrice;
    if (isNaN(basePrice) || basePrice < 0) { setError('Base price cannot be negative'); return; }
    setSaving(true);
    const res = await fetch('/api/admin/shop/products', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: product.id,
        name: form.name,
        slug: form.slug || null,
        description: form.description || null,
        story_context: form.story_context || null,
        selling_price: sellingPrice,
        base_price: basePrice,
        compare_at_price: form.compare_at_price ? Number(form.compare_at_price) : null,
        product_type: form.product_type,
        category: form.category,
        product_status: form.product_status,
        featured: form.featured,
        mockup_url: form.mockup_url || null,
        sku: form.sku || null,
        display_order: Number(form.display_order) || 0,
        sort_order: Number(form.display_order) || 0,
      }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error ?? 'Failed to update product'); setSaving(false); return; }
    onSaved();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div className="relative bg-stone-900 border border-stone-700 rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-white font-semibold text-base">Edit Product</h2>
          <button onClick={onClose} className="text-stone-500 hover:text-white text-lg">✕</button>
        </div>
        {error && <div className="bg-red-950/50 border border-red-800 rounded-lg px-3 py-2 text-red-400 text-xs mb-4">{error}</div>}
        {loadingProduct ? (
          <p className="text-stone-500 text-sm">Loading…</p>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-stone-400 text-xs block mb-1">Product Name *</label>
                <input name="name" value={form.name} onChange={handleChange} className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500" />
              </div>
              <div>
                <label className="text-stone-400 text-xs block mb-1">Product Type</label>
                <select name="product_type" value={form.product_type} onChange={handleChange} className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500">
                  {PRODUCT_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-stone-400 text-xs block mb-1">Slug</label>
                <input name="slug" value={form.slug} onChange={handleChange} className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500 font-mono" />
              </div>
              <div>
                <label className="text-stone-400 text-xs block mb-1">Category</label>
                <select name="category" value={form.category} onChange={handleChange} className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500">
                  {PRODUCT_CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="text-stone-400 text-xs block mb-1">Description</label>
              <textarea name="description" value={form.description} onChange={handleChange} rows={2} className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500 resize-none" />
            </div>
            <div>
              <label className="text-stone-400 text-xs block mb-1">Story / Context</label>
              <textarea name="story_context" value={form.story_context} onChange={handleChange} rows={2} className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500 resize-none" />
            </div>

            {/* Pricing section */}
            <div className="bg-stone-800/50 border border-stone-700 rounded-xl p-3">
              <p className="text-stone-400 text-xs font-semibold mb-2 uppercase tracking-wider">Pricing</p>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-stone-400 text-xs block mb-1">Selling Price ₹ *</label>
                  <input name="selling_price" value={form.selling_price} onChange={handleChange} type="number" min="0" className="w-full bg-stone-800 border border-amber-800/50 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-amber-700" />
                  <p className="text-stone-600 text-xs mt-0.5">Customer pays this</p>
                </div>
                <div>
                  <label className="text-stone-400 text-xs block mb-1">Base Price ₹</label>
                  <input name="base_price" value={form.base_price} onChange={handleChange} type="number" min="0" className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500" />
                  <p className="text-stone-600 text-xs mt-0.5">Cost reference</p>
                </div>
                <div>
                  <label className="text-stone-400 text-xs block mb-1">Compare-at ₹</label>
                  <input name="compare_at_price" value={form.compare_at_price} onChange={handleChange} type="number" min="0" placeholder="Leave blank to remove" className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500" />
                  <p className="text-stone-600 text-xs mt-0.5">Shown as strikethrough</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-stone-400 text-xs block mb-1">Product SKU</label>
                <input name="sku" value={form.sku} onChange={handleChange} placeholder="SH-GFGP-001" className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500 font-mono" />
              </div>
              <div>
                <label className="text-stone-400 text-xs block mb-1">Product Image URL</label>
                <input name="mockup_url" value={form.mockup_url} onChange={handleChange} placeholder="https://…" className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3 items-end">
              <div>
                <label className="text-stone-400 text-xs block mb-1">Status</label>
                <select name="product_status" value={form.product_status} onChange={handleChange} className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500">
                  <option value="draft">Draft</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <div>
                <label className="text-stone-400 text-xs block mb-1">Display Order</label>
                <input name="display_order" value={form.display_order} onChange={handleChange} type="number" min="0" className="w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500" />
              </div>
              <div>
                <label className="text-stone-400 text-xs block mb-1">Featured</label>
                <button type="button" onClick={() => setForm((p) => ({ ...p, featured: !p.featured }))} className={`w-full text-sm py-2 rounded-lg border transition-colors ${form.featured ? 'bg-amber-950/30 border-amber-800 text-amber-400' : 'bg-stone-800 border-stone-700 text-stone-500'}`}>
                  {form.featured ? '★ Featured' : '☆ Not Featured'}
                </button>
              </div>
            </div>
          </div>
        )}
        <div className="flex gap-3 mt-5">
          <button onClick={onClose} className="flex-1 bg-stone-800 hover:bg-stone-700 text-stone-300 text-sm py-2.5 rounded-xl transition-colors">Cancel</button>
          <button onClick={submit} disabled={saving || loadingProduct} className="flex-1 bg-amber-700 hover:bg-amber-600 text-white text-sm py-2.5 rounded-xl transition-colors disabled:opacity-60">
            {saving ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}
