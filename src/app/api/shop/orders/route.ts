import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

interface OrderItemInput {
  productId: string;
  quantity: number;
  shopId: string;
  variantId?: string;
  variantSnapshot?: Record<string, unknown> | null;
}

interface OrderPayload {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  deliveryCity: string;
  deliveryState: string;
  deliveryPincode: string;
  deliveryNotes?: string;
  items: OrderItemInput[];
  currency?: string;
}

function generateOrderRef(): string {
  const now = new Date();
  const yymm = `${String(now.getFullYear()).slice(2)}${String(now.getMonth() + 1).padStart(2, '0')}`;
  const rand = Math.random().toString(36).toUpperCase().slice(2, 8);
  return `HRT-${yymm}-${rand}`;
}

export async function POST(request: NextRequest) {
  try {
    const body: OrderPayload = await request.json();
    const {
      customerName, customerEmail, customerPhone,
      deliveryAddress, deliveryCity, deliveryState, deliveryPincode, deliveryNotes,
      items, currency,
    } = body;

    // Validate required customer fields
    if (!customerName || !customerEmail || !customerPhone || !deliveryAddress || !deliveryCity || !deliveryState || !deliveryPincode) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    if (!items?.length) {
      return NextResponse.json({ error: 'No items in order' }, { status: 400 });
    }

    // Validate each item has required fields
    for (const item of items) {
      if (!item.productId || !item.shopId || !item.quantity || item.quantity < 1) {
        return NextResponse.json({ error: 'Invalid item data' }, { status: 400 });
      }
    }

    const supabase = await createClient();

    // ─── SERVER-SIDE PRICE LOOKUP ───────────────────────────────────────────
    // NEVER trust browser-submitted prices. Fetch real prices from the database.
    const productIds = [...new Set(items.map((i) => i.productId))];
    const variantIds = items.map((i) => i.variantId).filter(Boolean) as string[];

    const { data: dbProducts, error: productError } = await supabase
      .from('shop_products')
      .select('id, shop_id, name, selling_price, price, product_status, active')
      .in('id', productIds);

    if (productError || !dbProducts?.length) {
      return NextResponse.json({ error: 'Failed to verify products' }, { status: 400 });
    }

    // Verify all products are active and belong to the claimed shop
    const productMap = new Map(dbProducts.map((p) => [p.id, p]));
    for (const item of items) {
      const dbProduct = productMap.get(item.productId);
      if (!dbProduct) {
        return NextResponse.json({ error: `Product not found: ${item.productId}` }, { status: 400 });
      }
      if (!dbProduct.active || dbProduct.product_status !== 'active') {
        return NextResponse.json({ error: `Product is not available: ${dbProduct.name}` }, { status: 400 });
      }
      if (dbProduct.shop_id !== item.shopId) {
        return NextResponse.json({ error: `Product does not belong to the specified shop` }, { status: 400 });
      }
    }

    // Fetch variant prices if any
    let variantMap = new Map<string, { price_override: number | null; variant_name: string; size: string | null; color: string | null }>();
    if (variantIds.length > 0) {
      const { data: dbVariants } = await supabase
        .from('product_variants')
        .select('id, product_id, variant_name, size, color, price_override, active')
        .in('id', variantIds);

      if (dbVariants) {
        for (const v of dbVariants) {
          if (!v.active) {
            return NextResponse.json({ error: `Variant is not available` }, { status: 400 });
          }
          variantMap.set(v.id, {
            price_override: v.price_override,
            variant_name: v.variant_name,
            size: v.size,
            color: v.color,
          });
        }
      }
    }

    // Calculate server-side prices
    const resolvedItems = items.map((item) => {
      const dbProduct = productMap.get(item.productId)!;
      const variant = item.variantId ? variantMap.get(item.variantId) : undefined;

      // Use variant price override if available, otherwise selling_price, fallback to price
      const unitPrice = variant?.price_override ?? dbProduct.selling_price ?? dbProduct.price;
      const lineTotal = unitPrice * item.quantity;

      return {
        productId: item.productId,
        shopId: item.shopId,
        productName: dbProduct.name,
        unitPrice,
        quantity: item.quantity,
        lineTotal,
        variantId: item.variantId ?? null,
        variantSnapshot: variant
          ? {
              variantName: variant.variant_name,
              size: variant.size,
              color: variant.color,
              priceOverride: variant.price_override,
            }
          : (item.variantSnapshot ?? {}),
      };
    });

    const subtotal = resolvedItems.reduce((sum, i) => sum + i.lineTotal, 0);
    const shippingCharge = 0; // Free shipping for MVP
    const totalAmount = subtotal + shippingCharge;
    // ────────────────────────────────────────────────────────────────────────

    const orderReference = generateOrderRef();

    const { data: order, error: orderError } = await supabase
      .from('shop_orders')
      .insert({
        order_reference: orderReference,
        customer_name: customerName,
        customer_email: customerEmail,
        customer_phone: customerPhone,
        delivery_address: deliveryAddress,
        delivery_city: deliveryCity,
        delivery_state: deliveryState,
        delivery_pincode: deliveryPincode,
        delivery_notes: deliveryNotes ?? null,
        total_amount: totalAmount,
        subtotal: subtotal,
        shipping_charge: shippingCharge,
        currency: currency ?? 'INR',
        payment_method: 'cod',
        payment_status: 'pending_cod',
        status: 'pending',
        pod_status: 'placed',
      })
      .select('id, order_reference')
      .single();

    if (orderError || !order) {
      return NextResponse.json({ error: orderError?.message ?? 'Failed to create order' }, { status: 500 });
    }

    const orderItems = resolvedItems.map((item) => ({
      order_id: order.id,
      product_id: item.productId,
      shop_id: item.shopId,
      product_name: item.productName,
      product_price: item.unitPrice,
      quantity: item.quantity,
      subtotal: item.lineTotal,
      line_total: item.lineTotal,
      variant_id: item.variantId,
      variant_snapshot: item.variantSnapshot,
    }));

    const { error: itemsError } = await supabase.from('shop_order_items').insert(orderItems);

    if (itemsError) {
      await supabase.from('shop_orders').delete().eq('id', order.id);
      return NextResponse.json({ error: itemsError.message }, { status: 500 });
    }

    // Create initial order event
    await supabase.from('shop_order_events').insert({
      order_id: order.id,
      event_type: 'order_placed',
      from_status: null,
      to_status: 'placed',
      notes: 'Order placed by customer (COD)',
      created_by: 'customer',
    });

    return NextResponse.json({
      orderReference: order.order_reference,
      orderId: order.id,
      total: totalAmount,
    }, { status: 201 });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Internal server error' }, { status: 500 });
  }
}
