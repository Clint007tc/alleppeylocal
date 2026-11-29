import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// GET /api/shop/products?shopSlug=xxx&productSlug=yyy
// or  /api/shop/products?shopSlug=xxx (list all active products)
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const shopSlug = searchParams.get('shopSlug');
  const productSlug = searchParams.get('productSlug');

  if (!shopSlug) return NextResponse.json({ error: 'shopSlug required' }, { status: 400 });

  const supabase = await createClient();

  // Verify shop is active
  const { data: shop } = await supabase
    .from('shops')
    .select('id, name, slug, active')
    .eq('slug', shopSlug)
    .eq('active', true)
    .single();

  if (!shop) return NextResponse.json({ error: 'Shop not found' }, { status: 404 });

  if (productSlug) {
    // Single product
    const { data: product } = await supabase
      .from('shop_products')
      .select('*')
      .eq('shop_id', shop.id)
      .eq('slug', productSlug)
      .eq('active', true)
      .eq('product_status', 'active')
      .single();

    if (!product) return NextResponse.json({ error: 'Product not found' }, { status: 404 });

    // Verify catalog is active if product belongs to one
    if (product.catalog_id) {
      const { data: catalog } = await supabase
        .from('shop_catalogs')
        .select('active')
        .eq('id', product.catalog_id)
        .single();
      if (!catalog || !catalog.active) {
        return NextResponse.json({ error: 'Product not available' }, { status: 404 });
      }
    }

    const { data: variants } = await supabase
      .from('product_variants')
      .select('id, variant_name, size, color, price_override, sku, active')
      .eq('product_id', product.id)
      .eq('active', true)
      .order('sort_order', { ascending: true });

    return NextResponse.json({ product, variants: variants ?? [], shop });
  }

  // List active products
  const { data: products } = await supabase
    .from('shop_products')
    .select('id, name, slug, price, selling_price, compare_at_price, currency, product_type, mockup_url, featured, description, gallery_images')
    .eq('shop_id', shop.id)
    .eq('active', true)
    .eq('product_status', 'active')
    .order('featured', { ascending: false })
    .order('display_order', { ascending: true });

  return NextResponse.json({ products: products ?? [], shop });
}
