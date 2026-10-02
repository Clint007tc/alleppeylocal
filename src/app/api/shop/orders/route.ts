import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

interface OrderItem {
  productId: string;
  quantity: number;
  shopId: string;
  productName: string;
  productPrice: number;
  subtotal: number;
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
  items: OrderItem[];
  totalAmount: number;
  subtotal?: number;
  currency: string;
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
      items, totalAmount, subtotal, currency,
    } = body;

    if (!customerName || !customerEmail || !customerPhone || !deliveryAddress || !deliveryCity || !deliveryState || !deliveryPincode) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    if (!items?.length) {
      return NextResponse.json({ error: 'No items in order' }, { status: 400 });
    }

    const supabase = await createClient();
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
        subtotal: subtotal ?? totalAmount,
        shipping_charge: 0,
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

    const orderItems = items.map((item) => ({
      order_id: order.id,
      product_id: item.productId,
      shop_id: item.shopId,
      product_name: item.productName,
      product_price: item.productPrice,
      quantity: item.quantity,
      subtotal: item.subtotal,
      line_total: item.subtotal,
      variant_id: item.variantId ?? null,
      variant_snapshot: item.variantSnapshot ?? {},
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

    return NextResponse.json({ orderReference: order.order_reference, orderId: order.id }, { status: 201 });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Internal server error' }, { status: 500 });
  }
}
