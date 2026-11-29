'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';

// ─── Types ────────────────────────────────────────────────────────────────────

interface Shop {
  id: string;
  name: string;
  slug: string;
  tagline?: string;
  short_description?: string;
  story?: string;
  story_heading?: string;
  story_attribution?: string;
  heritage?: string;
  location?: string;
  founded_year?: number | null;
  owner_name?: string;
  owner_story?: string;
  image_url?: string;
  cover_image_url?: string;
  photos?: string[];
  hero_eyebrow?: string;
  hero_title?: string;
  hero_description?: string;
  active: boolean;
  featured: boolean;
  linked_experience_slug?: string;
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
}

interface Product {
  id: string;
  shop_id: string;
  catalog_id?: string;
  name: string;
  slug?: string;
  description?: string;
  story_context?: string;
  heritage_note?: string;
  selling_price?: number;
  base_price?: number;
  compare_at_price?: number | null;
  price: number;
  currency: string;
  product_type?: string;
  category?: string;
  product_status?: string;
  active: boolean;
  featured?: boolean;
  image_url?: string;
  mockup_url?: string;
  design_front_url?: string;
  design_back_url?: string;
  gallery_images?: string[];
  sku?: string;
  display_order?: number;
}

// ─── Upload State ─────────────────────────────────────────────────────────────

interface UploadState {
  uploading: boolean;
  progress: number;
  error: string;
}

const initialUpload: UploadState = { uploading: false, progress: 0, error: '' };

// ─── Image Upload Component ───────────────────────────────────────────────────

function ImageUploader({
  label,
  currentUrl,
  onUploaded,
  onRemove,
  storagePath,
  accept = 'image/png,image/jpeg,image/webp',
}: {
  label: string;
  currentUrl?: string;
  onUploaded: (url: string) => void;
  onRemove?: () => void;
  storagePath: string;
  accept?: string;
}) {
  const [state, setState] = useState<UploadState>(initialUpload);
  const inputRef = useRef<HTMLInputElement>(null);

  const upload = async (file: File) => {
    // Client-side validation
    const allowed = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    if (!allowed.includes(file.type)) {
      setState({ uploading: false, progress: 0, error: 'Unsupported format. Use PNG, JPG, or WEBP.' });
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setState({ uploading: false, progress: 0, error: `File too large (${(file.size / 1024 / 1024).toFixed(1)} MB). Max 10 MB.` });
      return;
    }

    setState({ uploading: true, progress: 10, error: '' });

    const formData = new FormData();
    formData.append('file', file);
    formData.append('bucket', 'shop-assets');
    formData.append('path', storagePath);

    // Simulate progress
    const progressInterval = setInterval(() => {
      setState((prev) => ({
        ...prev,
        progress: Math.min(prev.progress + 15, 85),
      }));
    }, 200);

    try {
      const res = await fetch('/api/admin/shop/upload', {
        method: 'POST',
        body: formData,
      });
      clearInterval(progressInterval);
      const data = await res.json();
      if (!res.ok) {
        setState({ uploading: false, progress: 0, error: data.error ?? 'Upload failed' });
        return;
      }
      setState({ uploading: false, progress: 100, error: '' });
      onUploaded(data.url);
      // Reset progress after brief success display
      setTimeout(() => setState(initialUpload), 1500);
    } catch (err) {
      clearInterval(progressInterval);
      setState({ uploading: false, progress: 0, error: err instanceof Error ? err.message : 'Network error. Please try again.' });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) upload(file);
    // Reset input so same file can be re-selected
    e.target.value = '';
  };

  return (
    <div className="space-y-2">
      <p className="text-stone-400 text-xs font-medium">{label}</p>

      {/* Current image preview */}
      {currentUrl && (
        <div className="relative w-full max-w-xs">
          <img
            src={currentUrl}
            alt={label}
            className="w-full h-32 object-cover rounded-lg border border-stone-700"
          />
          {onRemove && (
            <button
              type="button"
              onClick={onRemove}
              className="absolute top-1.5 right-1.5 bg-black/70 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center hover:bg-red-900/80 transition-colors"
              title="Remove image"
            >
              ✕
            </button>
          )}
        </div>
      )}

      {/* Upload progress */}
      {state.uploading && (
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-stone-400">
            <span className="inline-block w-3 h-3 border-2 border-stone-500 border-t-amber-400 rounded-full animate-spin" />
            Uploading… {state.progress}%
          </div>
          <div className="w-full max-w-xs bg-stone-800 rounded-full h-1.5">
            <div
              className="bg-amber-500 h-1.5 rounded-full transition-all duration-200"
              style={{ width: `${state.progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Success */}
      {!state.uploading && state.progress === 100 && (
        <p className="text-emerald-400 text-xs">Uploaded ✓</p>
      )}

      {/* Error */}
      {state.error && (
        <p className="text-red-400 text-xs bg-red-950/30 border border-red-900 rounded px-2 py-1">{state.error}</p>
      )}

      {/* Upload button */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={state.uploading}
          className="text-xs bg-stone-800 hover:bg-stone-700 text-stone-300 border border-stone-600 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50 flex items-center gap-1.5"
        >
          <span>↑</span>
          {currentUrl ? 'Replace' : 'Upload Image'}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleFileChange}
          className="hidden"
        />
        <span className="text-stone-600 text-xs">PNG, JPG, WEBP · max 10 MB</span>
      </div>
    </div>
  );
}

// ─── Gallery Uploader ─────────────────────────────────────────────────────────

function GalleryUploader({
  label,
  photos,
  onPhotosChange,
  storagePath,
}: {
  label: string;
  photos: string[];
  onPhotosChange: (photos: string[]) => void;
  storagePath: string;
}) {
  const [state, setState] = useState<UploadState>(initialUpload);
  const inputRef = useRef<HTMLInputElement>(null);

  const uploadFile = async (file: File): Promise<string | null> => {
    const allowed = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    if (!allowed.includes(file.type)) return null;
    if (file.size > 10 * 1024 * 1024) return null;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('bucket', 'shop-assets');
    formData.append('path', storagePath);

    const res = await fetch('/api/admin/shop/upload', { method: 'POST', body: formData });
    const data = await res.json();
    if (!res.ok) return null;
    return data.url;
  };

  const handleFiles = async (files: FileList) => {
    setState({ uploading: true, progress: 10, error: '' });
    const urls: string[] = [];
    const total = files.length;

    for (let i = 0; i < total; i++) {
      const url = await uploadFile(files[i]);
      if (url) urls.push(url);
      setState((prev) => ({ ...prev, progress: Math.round(((i + 1) / total) * 90) }));
    }

    setState({ uploading: false, progress: 100, error: '' });
    onPhotosChange([...photos, ...urls]);
    setTimeout(() => setState(initialUpload), 1500);
  };

  const removePhoto = (idx: number) => {
    const updated = photos.filter((_, i) => i !== idx);
    onPhotosChange(updated);
  };

  return (
    <div className="space-y-2">
      <p className="text-stone-400 text-xs font-medium">{label}</p>

      {/* Thumbnails */}
      {photos.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {photos.map((url, i) => (
            <div key={i} className="relative">
              <img
                src={url}
                alt={`Gallery ${i + 1}`}
                className="w-20 h-20 object-cover rounded-lg border border-stone-700"
              />
              <button
                type="button"
                onClick={() => removePhoto(i)}
                className="absolute -top-1 -right-1 bg-black/80 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center hover:bg-red-900 transition-colors"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}

      {state.uploading && (
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-stone-400">
            <span className="inline-block w-3 h-3 border-2 border-stone-500 border-t-amber-400 rounded-full animate-spin" />
            Uploading… {state.progress}%
          </div>
          <div className="w-full max-w-xs bg-stone-800 rounded-full h-1.5">
            <div className="bg-amber-500 h-1.5 rounded-full transition-all duration-200" style={{ width: `${state.progress}%` }} />
          </div>
        </div>
      )}
      {!state.uploading && state.progress === 100 && (
        <p className="text-emerald-400 text-xs">Uploaded ✓</p>
      )}
      {state.error && (
        <p className="text-red-400 text-xs bg-red-950/30 border border-red-900 rounded px-2 py-1">{state.error}</p>
      )}

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={state.uploading}
          className="text-xs bg-stone-800 hover:bg-stone-700 text-stone-300 border border-stone-600 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50 flex items-center gap-1.5"
        >
          <span>↑</span>
          Upload Images
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          multiple
          onChange={(e) => { if (e.target.files?.length) handleFiles(e.target.files); e.target.value = ''; }}
          className="hidden"
        />
        <span className="text-stone-600 text-xs">Multiple allowed</span>
      </div>
    </div>
  );
}

// ─── Section Header ───────────────────────────────────────────────────────────

function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="border-b border-stone-800 pb-3 mb-4">
      <h3 className="text-white text-sm font-semibold">{title}</h3>
      {subtitle && <p className="text-stone-500 text-xs mt-0.5">{subtitle}</p>}
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-stone-400 text-xs block mb-1">{label}</label>
      {children}
      {hint && <p className="text-stone-600 text-xs mt-0.5">{hint}</p>}
    </div>
  );
}

const inputCls = 'w-full bg-stone-800 border border-stone-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-stone-500 placeholder:text-stone-600';
const textareaCls = `${inputCls} resize-none`;

// ─── Shop Editor Page ─────────────────────────────────────────────────────────

export default function ShopEditorPage() {
  const params = useParams();
  const router = useRouter();
  const shopId = params.shopId as string;

  const [shop, setShop] = useState<Shop | null>(null);
  const [catalogs, setCatalogs] = useState<Catalog[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');
  const [saveError, setSaveError] = useState('');
  const [activeTab, setActiveTab] = useState<'shop' | 'catalog' | 'product'>('shop');
  const [editingCatalog, setEditingCatalog] = useState<Catalog | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Shop form state
  const [shopForm, setShopForm] = useState<Partial<Shop>>({});

  const loadShop = useCallback(async () => {
    const { createClient } = await import('@/lib/supabase/client');
    const supabase = createClient();
    const { data } = await supabase
      .from('shops')
      .select('*')
      .eq('id', shopId)
      .single();
    if (data) {
      setShop(data);
      setShopForm({
        name: data.name,
        slug: data.slug,
        tagline: data.tagline ?? '',
        short_description: data.short_description ?? '',
        location: data.location ?? '',
        founded_year: data.founded_year ?? null,
        owner_name: data.owner_name ?? '',
        owner_story: data.owner_story ?? '',
        story: data.story ?? '',
        story_heading: data.story_heading ?? '',
        story_attribution: data.story_attribution ?? '',
        heritage: data.heritage ?? '',
        hero_eyebrow: data.hero_eyebrow ?? '',
        hero_title: data.hero_title ?? '',
        hero_description: data.hero_description ?? '',
        image_url: data.image_url ?? '',
        cover_image_url: data.cover_image_url ?? '',
        photos: Array.isArray(data.photos) ? data.photos : [],
      });
    }
  }, [shopId]);

  const loadCatalogs = useCallback(async () => {
    const res = await fetch(`/api/admin/shop/catalogs?shopId=${shopId}`);
    const data = await res.json();
    setCatalogs(data?.catalogs ?? []);
  }, [shopId]);

  const loadProducts = useCallback(async () => {
    const res = await fetch(`/api/admin/shop/products?shopId=${shopId}`);
    const data = await res.json();
    setProducts(data?.products ?? []);
  }, [shopId]);

  useEffect(() => {
    Promise.all([loadShop(), loadCatalogs(), loadProducts()]).finally(() => setLoading(false));
  }, [loadShop, loadCatalogs, loadProducts]);

  const handleShopChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setShopForm((prev) => ({ ...prev, [name]: value }));
  };

  const saveShop = async () => {
    if (!shop) return;
    setSaving(true);
    setSaveError('');
    setSaveMsg('');

    const res = await fetch('/api/admin/shop/shops', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: shop.id,
        name: shopForm.name,
        slug: shopForm.slug,
        tagline: shopForm.tagline || null,
        short_description: shopForm.short_description || null,
        location: shopForm.location || null,
        founded_year: shopForm.founded_year ? Number(shopForm.founded_year) : null,
        owner_name: shopForm.owner_name || null,
        owner_story: shopForm.owner_story || null,
        story: shopForm.story || null,
        story_heading: shopForm.story_heading || null,
        story_attribution: shopForm.story_attribution || null,
        heritage: shopForm.heritage || null,
        hero_eyebrow: shopForm.hero_eyebrow || null,
        hero_title: shopForm.hero_title || null,
        hero_description: shopForm.hero_description || null,
        image_url: shopForm.image_url || null,
        cover_image_url: shopForm.cover_image_url || null,
        photos: shopForm.photos ?? [],
      }),
    });

    const data = await res.json();
    setSaving(false);

    if (!res.ok) {
      setSaveError(data.error ?? 'Failed to save');
      return;
    }

    setSaveMsg('Changes saved ✓');
    await loadShop();
    setTimeout(() => setSaveMsg(''), 3000);
  };

  if (loading) {
    return (
      <div className="max-w-4xl">
        <p className="text-stone-500 text-sm">Loading editor…</p>
      </div>
    );
  }

  if (!shop) {
    return (
      <div className="max-w-4xl">
        <p className="text-red-400 text-sm">Shop not found.</p>
        <Link href="/admin/shop" className="text-amber-400 text-sm underline mt-2 block">← Back to Heritage Collections</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-2 text-stone-500 text-xs mb-1">
            <Link href="/admin/shop" className="hover:text-stone-300 transition-colors">Heritage Collections</Link>
            <span>/</span>
            <span className="text-stone-300">{shop.name}</span>
            <span>/</span>
            <span>Edit</span>
          </div>
          <h1 className="text-white text-xl font-semibold">Edit — {shop.name}</h1>
        </div>
        <div className="flex items-center gap-2">
          <a
            href={`/shop/${shop.slug}?preview=admin`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-amber-500 hover:text-amber-300 border border-amber-800 px-3 py-1.5 rounded-lg transition-colors"
          >
            Preview Store →
          </a>
          <Link href="/admin/shop" className="text-xs text-stone-400 hover:text-white border border-stone-700 px-3 py-1.5 rounded-lg transition-colors">
            ← Back
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b border-stone-800">
        {(['shop', 'catalog', 'product'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`text-sm px-4 py-2 capitalize transition-colors border-b-2 -mb-px ${
              activeTab === tab
                ? 'text-white border-amber-500' :'text-stone-500 border-transparent hover:text-stone-300'
            }`}
          >
            {tab === 'shop' ? 'Shop Content' : tab === 'catalog' ? `Catalogs (${catalogs.length})` : `Products (${products.length})`}
          </button>
        ))}
      </div>

      {/* ── SHOP TAB ── */}
      {activeTab === 'shop' && (
        <div className="space-y-8">
          {/* Save bar */}
          <div className="flex items-center gap-3">
            {saveMsg && <span className="text-emerald-400 text-sm">{saveMsg}</span>}
            {saveError && <span className="text-red-400 text-sm">{saveError}</span>}
            <div className="ml-auto flex gap-2">
              <button
                onClick={() => router.push('/admin/shop')}
                className="text-sm text-stone-400 hover:text-white border border-stone-700 px-4 py-2 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={saveShop}
                disabled={saving}
                className="text-sm bg-amber-700 hover:bg-amber-600 text-white px-5 py-2 rounded-lg transition-colors disabled:opacity-60 flex items-center gap-2"
              >
                {saving ? (
                  <>
                    <span className="inline-block w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Saving…
                  </>
                ) : 'Save Changes'}
              </button>
            </div>
          </div>

          {/* A. Basic Information */}
          <div className="bg-stone-900 border border-stone-800 rounded-xl p-5">
            <SectionHeader title="A. Basic Information" subtitle="Core shop identity fields" />
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Field label="Shop Name *">
                  <input name="name" value={shopForm.name ?? ''} onChange={handleShopChange} className={inputCls} />
                </Field>
                <Field label="Slug (URL)" hint="/shop/{slug}">
                  <input name="slug" value={shopForm.slug ?? ''} onChange={handleShopChange} className={`${inputCls} font-mono`} />
                </Field>
              </div>
              <Field label="Tagline">
                <input name="tagline" value={shopForm.tagline ?? ''} onChange={handleShopChange} placeholder="Good Food. Good People." className={inputCls} />
              </Field>
              <Field label="Short Description">
                <textarea name="short_description" value={shopForm.short_description ?? ''} onChange={handleShopChange} rows={2} placeholder="A legendary Alleppey institution since decades." className={textareaCls} />
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Location">
                  <input name="location" value={shopForm.location ?? ''} onChange={handleShopChange} placeholder="Alleppey, Kerala" className={inputCls} />
                </Field>
                <Field label="Founded Year">
                  <input name="founded_year" value={shopForm.founded_year ?? ''} onChange={handleShopChange} type="number" placeholder="1952" className={inputCls} />
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Owner / Artisan Name">
                  <input name="owner_name" value={shopForm.owner_name ?? ''} onChange={handleShopChange} placeholder="Name" className={inputCls} />
                </Field>
                <Field label="Story Attribution">
                  <input name="story_attribution" value={shopForm.story_attribution ?? ''} onChange={handleShopChange} placeholder="Source / credit" className={inputCls} />
                </Field>
              </div>
            </div>
          </div>

          {/* B. Hero / Store Presentation */}
          <div className="bg-stone-900 border border-stone-800 rounded-xl p-5">
            <SectionHeader
              title="B. Hero / Store Presentation"
              subtitle="Content displayed at the top of the shop storefront. Leave blank to use defaults."
            />
            <div className="space-y-4">
              <Field label="Hero Eyebrow" hint="Small label above the heading (e.g. HERITAGE COLLECTION)">
                <input name="hero_eyebrow" value={shopForm.hero_eyebrow ?? ''} onChange={handleShopChange} placeholder="HERITAGE COLLECTION" className={inputCls} />
              </Field>
              <Field label="Hero Heading" hint="Main title on the hero (e.g. THE STORY OF SUBHASH HOTEL)">
                <input name="hero_title" value={shopForm.hero_title ?? ''} onChange={handleShopChange} placeholder="THE STORY OF SUBHASH HOTEL" className={inputCls} />
              </Field>
              <Field label="Hero Description" hint="Subtitle / description below the heading">
                <textarea name="hero_description" value={shopForm.hero_description ?? ''} onChange={handleShopChange} rows={3} placeholder="A legendary Alleppey institution where good food and good people have met for generations." className={textareaCls} />
              </Field>

              <div className="border-t border-stone-800 pt-4">
                <ImageUploader
                  label="Cover / Hero Image"
                  currentUrl={shopForm.cover_image_url}
                  storagePath={`shops/${shop.id}/cover`}
                  onUploaded={(url) => setShopForm((p) => ({ ...p, cover_image_url: url }))}
                  onRemove={() => setShopForm((p) => ({ ...p, cover_image_url: '' }))}
                />
              </div>
            </div>
          </div>

          {/* C. What Makes This Place Special */}
          <div className="bg-stone-900 border border-stone-800 rounded-xl p-5">
            <SectionHeader
              title="C. What Makes This Place Special"
              subtitle="Content for the character cards section. Cards only appear when data is present."
            />
            <div className="space-y-4">
              <Field label="Heritage / History" hint="Shown as Heritage card">
                <textarea name="heritage" value={shopForm.heritage ?? ''} onChange={handleShopChange} rows={4} placeholder="Full heritage story…" className={textareaCls} />
              </Field>
              <Field label="Owner Story" hint="Shown as People card (requires Owner Name above)">
                <textarea name="owner_story" value={shopForm.owner_story ?? ''} onChange={handleShopChange} rows={3} placeholder="The story of the owner / artisan…" className={textareaCls} />
              </Field>
            </div>
          </div>

          {/* D. Story Section */}
          <div className="bg-stone-900 border border-stone-800 rounded-xl p-5">
            <SectionHeader
              title="D. Story Section"
              subtitle="The main narrative shown in the story panel on the storefront."
            />
            <div className="space-y-4">
              <Field label="Story Heading" hint="Optional heading above the story text">
                <input name="story_heading" value={shopForm.story_heading ?? ''} onChange={handleShopChange} placeholder="Our Story" className={inputCls} />
              </Field>
              <Field label="Story Body">
                <textarea name="story" value={shopForm.story ?? ''} onChange={handleShopChange} rows={5} placeholder="The story of this place…" className={textareaCls} />
              </Field>
            </div>
          </div>

          {/* E. Images */}
          <div className="bg-stone-900 border border-stone-800 rounded-xl p-5">
            <SectionHeader title="E. Images" subtitle="Shop thumbnail and gallery photos" />
            <div className="space-y-6">
              <ImageUploader
                label="Shop Thumbnail (image_url)"
                currentUrl={shopForm.image_url}
                storagePath={`shops/${shop.id}/thumbnail`}
                onUploaded={(url) => setShopForm((p) => ({ ...p, image_url: url }))}
                onRemove={() => setShopForm((p) => ({ ...p, image_url: '' }))}
              />
              <GalleryUploader
                label="Gallery Photos"
                photos={shopForm.photos ?? []}
                storagePath={`shops/${shop.id}/gallery`}
                onPhotosChange={(photos) => setShopForm((p) => ({ ...p, photos }))}
              />
            </div>
          </div>

          {/* Bottom save bar */}
          <div className="flex items-center gap-3 pb-8">
            {saveMsg && <span className="text-emerald-400 text-sm">{saveMsg}</span>}
            {saveError && <span className="text-red-400 text-sm">{saveError}</span>}
            <div className="ml-auto flex gap-2">
              <button
                onClick={() => router.push('/admin/shop')}
                className="text-sm text-stone-400 hover:text-white border border-stone-700 px-4 py-2 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={saveShop}
                disabled={saving}
                className="text-sm bg-amber-700 hover:bg-amber-600 text-white px-5 py-2 rounded-lg transition-colors disabled:opacity-60 flex items-center gap-2"
              >
                {saving ? (
                  <>
                    <span className="inline-block w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Saving…
                  </>
                ) : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── CATALOG TAB ── */}
      {activeTab === 'catalog' && (
        <div className="space-y-4">
          {catalogs.length === 0 ? (
            <div className="text-center py-12 bg-stone-900 border border-stone-800 rounded-xl">
              <p className="text-stone-500 text-sm">No catalogs yet.</p>
            </div>
          ) : (
            catalogs.map((catalog) => (
              <div key={catalog.id} className="bg-stone-900 border border-stone-800 rounded-xl p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    {catalog.cover_image_url && (
                      <img src={catalog.cover_image_url} alt={catalog.name} className="w-12 h-12 rounded-lg object-cover border border-stone-700 flex-shrink-0" />
                    )}
                    <div>
                      <p className="text-white font-medium text-sm">{catalog.name}</p>
                      <p className="text-stone-500 text-xs font-mono">{catalog.slug}</p>
                      {catalog.description && <p className="text-stone-500 text-xs mt-0.5 max-w-sm">{catalog.description}</p>}
                      <span className={`inline-flex items-center text-xs px-2 py-0.5 rounded border mt-1 ${catalog.active ? 'text-emerald-400 border-emerald-800 bg-emerald-950/30' : 'text-amber-400 border-amber-800 bg-amber-950/30'}`}>
                        {catalog.active ? 'Active' : 'Draft'}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => setEditingCatalog(editingCatalog?.id === catalog.id ? null : catalog)}
                    className="text-xs text-amber-400 border border-amber-800 px-3 py-1.5 rounded-lg hover:bg-amber-950/30 transition-colors flex-shrink-0"
                  >
                    {editingCatalog?.id === catalog.id ? 'Close ▲' : 'Edit ▼'}
                  </button>
                </div>

                {editingCatalog?.id === catalog.id && (
                  <CatalogEditorInline
                    catalog={catalog}
                    shopId={shop.id}
                    onSaved={() => { loadCatalogs(); setEditingCatalog(null); }}
                  />
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* ── PRODUCT TAB ── */}
      {activeTab === 'product' && (
        <div className="space-y-4">
          {products.length === 0 ? (
            <div className="text-center py-12 bg-stone-900 border border-stone-800 rounded-xl">
              <p className="text-stone-500 text-sm">No products yet.</p>
            </div>
          ) : (
            products.map((product) => (
              <div key={product.id} className="bg-stone-900 border border-stone-800 rounded-xl p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    {(product.mockup_url ?? product.image_url) && (
                      <img src={product.mockup_url ?? product.image_url} alt={product.name} className="w-12 h-12 rounded-lg object-cover border border-stone-700 flex-shrink-0" />
                    )}
                    <div>
                      <p className="text-white font-medium text-sm">{product.name}</p>
                      {product.slug && <p className="text-stone-500 text-xs font-mono">{product.slug}</p>}
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`inline-flex items-center text-xs px-2 py-0.5 rounded border ${
                          product.product_status === 'active' ? 'text-emerald-400 border-emerald-800 bg-emerald-950/30' :
                          product.product_status === 'draft'? 'text-amber-400 border-amber-800 bg-amber-950/30' : 'text-stone-500 border-stone-700'
                        }`}>
                          {product.product_status ?? 'draft'}
                        </span>
                        <span className="text-stone-500 text-xs">₹{Number(product.selling_price ?? product.price).toLocaleString('en-IN')}</span>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setEditingProduct(editingProduct?.id === product.id ? null : product)}
                    className="text-xs text-amber-400 border border-amber-800 px-3 py-1.5 rounded-lg hover:bg-amber-950/30 transition-colors flex-shrink-0"
                  >
                    {editingProduct?.id === product.id ? 'Close ▲' : 'Edit ▼'}
                  </button>
                </div>

                {editingProduct?.id === product.id && (
                  <ProductEditorInline
                    product={product}
                    shopId={shop.id}
                    onSaved={() => { loadProducts(); setEditingProduct(null); }}
                  />
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

// ─── Catalog Editor Inline ────────────────────────────────────────────────────

function CatalogEditorInline({ catalog, shopId, onSaved }: { catalog: Catalog; shopId: string; onSaved: () => void }) {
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
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  };

  const save = async () => {
    if (!form.name || !form.slug) { setError('Name and slug are required'); return; }
    setSaving(true);
    setError('');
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
    setSaving(false);
    if (!res.ok) { setError(data.error ?? 'Failed to save'); return; }
    setSuccess('Saved ✓');
    setTimeout(() => { setSuccess(''); onSaved(); }, 1200);
  };

  return (
    <div className="mt-4 border-t border-stone-800 pt-4 space-y-4">
      {error && <p className="text-red-400 text-xs bg-red-950/30 border border-red-900 rounded px-3 py-2">{error}</p>}
      {success && <p className="text-emerald-400 text-xs">{success}</p>}

      <div className="grid grid-cols-2 gap-3">
        <Field label="Catalog Name *">
          <input name="name" value={form.name} onChange={handleChange} className={inputCls} />
        </Field>
        <Field label="Slug *">
          <input name="slug" value={form.slug} onChange={handleChange} className={`${inputCls} font-mono`} />
        </Field>
      </div>
      <Field label="Collection Heading" hint="Displayed as the heading on the storefront. Leave blank to use Catalog Name.">
        <input name="display_heading" value={form.display_heading} onChange={handleChange} placeholder="e.g. Take the Story Home" className={inputCls} />
      </Field>
      <Field label="Description">
        <textarea name="description" value={form.description} onChange={handleChange} rows={2} className={textareaCls} />
      </Field>
      <div className="grid grid-cols-2 gap-3 items-end">
        <Field label="Display Order">
          <input name="display_order" value={form.display_order} onChange={handleChange} type="number" min="0" className={inputCls} />
        </Field>
        <Field label="Status">
          <button
            type="button"
            onClick={() => setForm((p) => ({ ...p, active: !p.active }))}
            className={`w-full text-sm py-2 rounded-lg border transition-colors ${form.active ? 'bg-emerald-950/30 border-emerald-800 text-emerald-400' : 'bg-amber-950/30 border-amber-800 text-amber-400'}`}
          >
            {form.active ? 'Active' : 'Draft'}
          </button>
        </Field>
      </div>

      <ImageUploader
        label="Cover Image"
        currentUrl={form.cover_image_url}
        storagePath={`shops/${shopId}/catalogs/${catalog.id}`}
        onUploaded={(url) => setForm((p) => ({ ...p, cover_image_url: url }))}
        onRemove={() => setForm((p) => ({ ...p, cover_image_url: '' }))}
      />

      <div className="flex gap-2 pt-2">
        <button onClick={save} disabled={saving} className="text-sm bg-amber-700 hover:bg-amber-600 text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-60">
          {saving ? 'Saving…' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
}

// ─── Product Editor Inline ────────────────────────────────────────────────────

const PRODUCT_TYPES = [
  { value: 't_shirt', label: 'T-Shirt' }, { value: 'oversized_t_shirt', label: 'Oversized T-Shirt' },
  { value: 'hoodie', label: 'Hoodie' }, { value: 'tote_bag', label: 'Tote Bag' },
  { value: 'poster', label: 'Poster' }, { value: 'mug', label: 'Mug' },
  { value: 'cap', label: 'Cap' }, { value: 'bottle', label: 'Bottle' },
  { value: 'keychain', label: 'Keychain' }, { value: 'sticker', label: 'Sticker' },
  { value: 'postcard', label: 'Postcard' }, { value: 'merchandise_box', label: 'Merchandise Box' },
  { value: 'other', label: 'Other' },
];

const PRODUCT_CATEGORIES = [
  { value: 'textiles', label: 'Textiles' }, { value: 'spices', label: 'Spices' },
  { value: 'handicrafts', label: 'Handicrafts' }, { value: 'coir', label: 'Coir' },
  { value: 'pottery', label: 'Pottery' }, { value: 'food', label: 'Food' },
  { value: 'art', label: 'Art' }, { value: 'other', label: 'Other' },
];

function ProductEditorInline({ product, shopId, onSaved }: { product: Product; shopId: string; onSaved: () => void }) {
  const [form, setForm] = useState({
    name: product.name,
    slug: product.slug ?? '',
    description: product.description ?? '',
    story_context: product.story_context ?? '',
    heritage_note: product.heritage_note ?? '',
    selling_price: String(product.selling_price ?? product.price),
    base_price: String(product.base_price ?? product.selling_price ?? product.price),
    compare_at_price: product.compare_at_price ? String(product.compare_at_price) : '',
    product_type: product.product_type ?? 't_shirt',
    category: product.category ?? 'textiles',
    product_status: product.product_status ?? 'draft',
    featured: product.featured ?? false,
    sku: product.sku ?? '',
    display_order: String(product.display_order ?? 0),
    image_url: product.image_url ?? '',
    mockup_url: product.mockup_url ?? '',
    design_front_url: product.design_front_url ?? '',
    design_back_url: product.design_back_url ?? '',
    gallery_images: Array.isArray(product.gallery_images) ? product.gallery_images : [],
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  };

  const save = async () => {
    if (!form.name) { setError('Product name is required'); return; }
    const sellingPrice = Number(form.selling_price);
    if (isNaN(sellingPrice) || sellingPrice < 0) { setError('Valid selling price required'); return; }
    setSaving(true);
    setError('');
    const res = await fetch('/api/admin/shop/products', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: product.id,
        name: form.name,
        slug: form.slug || null,
        description: form.description || null,
        story_context: form.story_context || null,
        heritage_note: form.heritage_note || null,
        selling_price: sellingPrice,
        base_price: form.base_price ? Number(form.base_price) : sellingPrice,
        compare_at_price: form.compare_at_price ? Number(form.compare_at_price) : null,
        product_type: form.product_type,
        category: form.category,
        product_status: form.product_status,
        featured: form.featured,
        sku: form.sku || null,
        display_order: Number(form.display_order) || 0,
        sort_order: Number(form.display_order) || 0,
        image_url: form.image_url || null,
        mockup_url: form.mockup_url || null,
        design_front_url: form.design_front_url || null,
        design_back_url: form.design_back_url || null,
        gallery_images: form.gallery_images,
      }),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) { setError(data.error ?? 'Failed to save'); return; }
    setSuccess('Saved ✓');
    setTimeout(() => { setSuccess(''); onSaved(); }, 1200);
  };

  return (
    <div className="mt-4 border-t border-stone-800 pt-4 space-y-4">
      {error && <p className="text-red-400 text-xs bg-red-950/30 border border-red-900 rounded px-3 py-2">{error}</p>}
      {success && <p className="text-emerald-400 text-xs">{success}</p>}

      <div className="grid grid-cols-2 gap-3">
        <Field label="Product Name *">
          <input name="name" value={form.name} onChange={handleChange} className={inputCls} />
        </Field>
        <Field label="Product Type">
          <select name="product_type" value={form.product_type} onChange={handleChange} className={inputCls}>
            {PRODUCT_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Slug">
          <input name="slug" value={form.slug} onChange={handleChange} className={`${inputCls} font-mono`} />
        </Field>
        <Field label="Category">
          <select name="category" value={form.category} onChange={handleChange} className={inputCls}>
            {PRODUCT_CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </Field>
      </div>
      <Field label="Description">
        <textarea name="description" value={form.description} onChange={handleChange} rows={2} className={textareaCls} />
      </Field>
      <Field label="Story / Context">
        <textarea name="story_context" value={form.story_context} onChange={handleChange} rows={2} className={textareaCls} />
      </Field>
      <Field label="Heritage Note">
        <textarea name="heritage_note" value={form.heritage_note} onChange={handleChange} rows={2} className={textareaCls} />
      </Field>

      {/* Pricing */}
      <div className="bg-stone-800/50 border border-stone-700 rounded-xl p-3">
        <p className="text-stone-400 text-xs font-semibold mb-2 uppercase tracking-wider">Pricing</p>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Selling Price ₹ *" hint="Customer pays this">
            <input name="selling_price" value={form.selling_price} onChange={handleChange} type="number" min="0" className={inputCls} />
          </Field>
          <Field label="Base Price ₹" hint="Cost reference">
            <input name="base_price" value={form.base_price} onChange={handleChange} type="number" min="0" className={inputCls} />
          </Field>
          <Field label="Compare-at ₹" hint="Strikethrough price">
            <input name="compare_at_price" value={form.compare_at_price} onChange={handleChange} type="number" min="0" placeholder="Leave blank to remove" className={inputCls} />
          </Field>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 items-end">
        <Field label="Status">
          <select name="product_status" value={form.product_status} onChange={handleChange} className={inputCls}>
            <option value="draft">Draft</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </Field>
        <Field label="SKU">
          <input name="sku" value={form.sku} onChange={handleChange} className={`${inputCls} font-mono`} />
        </Field>
        <Field label="Display Order">
          <input name="display_order" value={form.display_order} onChange={handleChange} type="number" min="0" className={inputCls} />
        </Field>
      </div>

      <div>
        <label className="text-stone-400 text-xs block mb-1">Featured</label>
        <button
          type="button"
          onClick={() => setForm((p) => ({ ...p, featured: !p.featured }))}
          className={`text-sm px-4 py-1.5 rounded-lg border transition-colors ${form.featured ? 'bg-amber-950/30 border-amber-800 text-amber-400' : 'bg-stone-800 border-stone-700 text-stone-500'}`}
        >
          {form.featured ? '★ Featured' : '☆ Not Featured'}
        </button>
      </div>

      {/* Product Images */}
      <div className="border-t border-stone-800 pt-4 space-y-5">
        <p className="text-stone-300 text-xs font-semibold uppercase tracking-wider">Product Images</p>
        <ImageUploader
          label="Main Product Image (image_url)"
          currentUrl={form.image_url}
          storagePath={`shops/${shopId}/products/${product.id}/main`}
          onUploaded={(url) => setForm((p) => ({ ...p, image_url: url }))}
          onRemove={() => setForm((p) => ({ ...p, image_url: '' }))}
        />
        <ImageUploader
          label="Mockup Image (mockup_url)"
          currentUrl={form.mockup_url}
          storagePath={`shops/${shopId}/products/${product.id}/mockup`}
          onUploaded={(url) => setForm((p) => ({ ...p, mockup_url: url }))}
          onRemove={() => setForm((p) => ({ ...p, mockup_url: '' }))}
        />
        <ImageUploader
          label="Front Design (design_front_url)"
          currentUrl={form.design_front_url}
          storagePath={`shops/${shopId}/products/${product.id}/front`}
          onUploaded={(url) => setForm((p) => ({ ...p, design_front_url: url }))}
          onRemove={() => setForm((p) => ({ ...p, design_front_url: '' }))}
        />
        <ImageUploader
          label="Back Design (design_back_url)"
          currentUrl={form.design_back_url}
          storagePath={`shops/${shopId}/products/${product.id}/back`}
          onUploaded={(url) => setForm((p) => ({ ...p, design_back_url: url }))}
          onRemove={() => setForm((p) => ({ ...p, design_back_url: '' }))}
        />
        <GalleryUploader
          label="Gallery Images"
          photos={form.gallery_images}
          storagePath={`shops/${shopId}/products/${product.id}/gallery`}
          onPhotosChange={(imgs) => setForm((p) => ({ ...p, gallery_images: imgs }))}
        />
      </div>

      <div className="flex gap-2 pt-2">
        <button onClick={save} disabled={saving} className="text-sm bg-amber-700 hover:bg-amber-600 text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-60">
          {saving ? 'Saving…' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
}
