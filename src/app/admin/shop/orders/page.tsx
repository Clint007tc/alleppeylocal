'use client';

import { Fragment, useEffect, useState, useCallback } from 'react';
import Link from 'next/link';

interface OrderEvent {
  id: string;
  event_type: string;
  from_status?: string;
  to_status?: string;
  notes?: string;
  created_by?: string;
  created_at: string;
}

interface OrderItem {
  id: string;
  product_name: string;
  product_price: number;
  quantity: number;
  subtotal: number;
  line_total?: number;
  shop_id: string;
  variant_snapshot?: Record<string, string>;
}

interface Order {
  id: string;
  order_reference: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  delivery_address: string;
  delivery_city: string;
  delivery_state: string;
  delivery_pincode: string;
  delivery_notes?: string;
  status: string;
  pod_status?: string;
  total_amount: number;
  currency: string;
  payment_method: string;
  payment_status?: string;
  admin_notes?: string;
  created_at: string;
  items?: OrderItem[];
  events?: OrderEvent[];
  expanded?: boolean;
}

const POD_STATUSES = ['placed', 'confirmed', 'printing', 'packed', 'shipped', 'delivered', 'cancelled', 'returned'];

const statusColors: Record<string, string> = {
  placed: 'text-amber-400 border-amber-800 bg-amber-950/30',
  confirmed: 'text-blue-400 border-blue-800 bg-blue-950/30',
  printing: 'text-violet-400 border-violet-800 bg-violet-950/30',
  packed: 'text-sky-400 border-sky-800 bg-sky-950/30',
  shipped: 'text-indigo-400 border-indigo-800 bg-indigo-950/30',
  delivered: 'text-emerald-400 border-emerald-800 bg-emerald-950/30',
  cancelled: 'text-red-400 border-red-800 bg-red-950/30',
  returned: 'text-orange-400 border-orange-800 bg-orange-950/30',
};

const statusIcons: Record<string, string> = {
  placed: '📋', confirmed: '✅', printing: '🖨️', packed: '📦',
  shipped: '🚚', delivered: '🏠', cancelled: '✕', returned: '↩',
};

export default function AdminShopOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [saving, setSaving] = useState('');

  const load = useCallback(async () => {
    try {
      // Use the browser Supabase client directly — avoids the unreliable
      // x-sb-token → middleware → server cookie bridge in iframe environments.
      const { createClient } = await import('@/lib/supabase/client');
      const supabase = createClient();
      let query = supabase
        .from('shop_orders')
        .select('id, order_reference, customer_name, customer_email, customer_phone, delivery_address, delivery_city, delivery_state, delivery_pincode, delivery_notes, status, pod_status, total_amount, currency, payment_method, payment_status, admin_notes, created_at')
        .order('created_at', { ascending: false });
      if (statusFilter && statusFilter !== 'all') {
        query = query.eq('pod_status', statusFilter);
      }
      const { data: orders, error: sbError } = await query;
      if (sbError) throw new Error(sbError.message);
      setOrders(orders ?? []);
    } catch (err) {
      setError('Unable to load orders. ' + (err instanceof Error ? err.message : ''));
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => { load(); }, [load]);

  const loadDetails = async (orderId: string) => {
    try {
      const { createClient } = await import('@/lib/supabase/client');
      const supabase = createClient();
      const [itemsResult, eventsResult] = await Promise.all([
        supabase
          .from('shop_order_items')
          .select('id, product_name, product_price, quantity, subtotal, line_total, shop_id, variant_snapshot')
          .eq('order_id', orderId)
          .order('created_at', { ascending: true }),
        supabase
          .from('shop_order_events')
          .select('id, event_type, from_status, to_status, notes, created_by, created_at')
          .eq('order_id', orderId)
          .order('created_at', { ascending: true }),
      ]);
      const items = itemsResult.data;
      const events = eventsResult.data;
      setOrders((prev) => prev.map((o) => o.id === orderId ? { ...o, items: items ?? [], events: events ?? [], expanded: true } : o));
    } catch {
      setOrders((prev) => prev.map((o) => o.id === orderId ? { ...o, items: [], events: [], expanded: true } : o));
    }
  };

  const toggleExpand = (order: Order) => {
    if (order.expanded) {
      setOrders((prev) => prev.map((o) => o.id === order.id ? { ...o, expanded: false } : o));
    } else {
      loadDetails(order.id);
    }
  };

  const updateStatus = async (orderId: string, pod_status: string) => {
    setSaving(orderId);
    await fetch('/api/admin/shop/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: orderId, pod_status }),
    });
    await load();
    setSaving('');
  };

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch { return dateStr; }
  };

  const displayStatus = (order: Order) => order.pod_status ?? order.status;

  return (
    <div className="max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-white text-xl font-semibold">Print-on-Demand Orders</h1>
          <p className="text-stone-500 text-sm mt-0.5">COD orders — manage fulfillment workflow</p>
        </div>
        <Link href="/admin/shop" className="bg-stone-800 hover:bg-stone-700 text-stone-300 text-sm px-4 py-2 rounded-md transition-colors">
          ← Catalog
        </Link>
      </div>

      {/* POD Workflow Banner */}
      <div className="bg-stone-900 border border-stone-800 rounded-xl px-4 py-3 mb-5 flex items-center gap-2 overflow-x-auto">
        {POD_STATUSES.slice(0, 6).map((s, i) => (
          <Fragment key={s}>
            <span className={`text-xs font-medium whitespace-nowrap ${statusColors[s]?.split(' ')[0] ?? 'text-stone-400'}`}>
              {statusIcons[s]} {s.charAt(0).toUpperCase() + s.slice(1)}
            </span>
            {i < 5 && <span className="text-stone-700 text-xs">→</span>}
          </Fragment>
        ))}
      </div>

      {/* Status filter */}
      <div className="flex flex-wrap gap-2 mb-5">
        {['all', ...POD_STATUSES].map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-colors capitalize ${statusFilter === s ? 'bg-amber-700 text-white border-amber-700' : 'text-stone-400 border-stone-700 hover:border-stone-500'}`}
          >
            {s === 'all' ? 'All' : `${statusIcons[s] ?? ''} ${s}`}
          </button>
        ))}
      </div>

      {error && <div className="bg-red-950/50 border border-red-800 rounded-lg px-4 py-3 text-red-400 text-sm mb-4">{error}</div>}

      {loading ? (
        <div className="text-stone-500 text-sm">Loading…</div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16 bg-stone-900 border border-stone-800 rounded-xl">
          <div className="text-4xl mb-3 opacity-30">📦</div>
          <p className="text-stone-500 text-sm">No orders yet.</p>
          <p className="text-stone-600 text-xs mt-1">Orders will appear here when customers place COD orders.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const ds = displayStatus(order);
            return (
              <div key={order.id} className="bg-stone-900 border border-stone-800 rounded-xl overflow-hidden">
                <div className="flex items-start gap-4 px-5 py-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="text-white font-mono text-sm font-medium">{order.order_reference}</span>
                      <span className={`text-xs rounded-full px-2 py-0.5 border capitalize ${statusColors[ds] ?? 'text-stone-400 border-stone-700'}`}>
                        {statusIcons[ds] ?? ''} {ds}
                      </span>
                      <span className="text-xs text-stone-600 border border-stone-800 rounded-full px-2 py-0.5">COD</span>
                    </div>
                    <p className="text-stone-300 text-xs">{order.customer_name} · {order.customer_phone}</p>
                    <p className="text-stone-500 text-xs">{order.delivery_city}, {order.delivery_state} {order.delivery_pincode}</p>
                    <p className="text-stone-600 text-xs mt-0.5">{formatDate(order.created_at)}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0 flex-wrap justify-end">
                    <span className="text-white text-sm font-semibold">₹{Number(order.total_amount).toLocaleString('en-IN')}</span>
                    <select
                      value={ds}
                      onChange={(e) => updateStatus(order.id, e.target.value)}
                      disabled={saving === order.id}
                      className="bg-stone-800 border border-stone-700 text-stone-300 text-xs rounded px-2 py-1 focus:outline-none focus:border-stone-500"
                    >
                      {POD_STATUSES.map((s) => (
                        <option key={s} value={s} className="capitalize">{s}</option>
                      ))}
                    </select>
                    <button
                      onClick={() => toggleExpand(order)}
                      className="text-xs text-stone-500 hover:text-white transition-colors px-2 py-1 rounded border border-stone-700"
                    >
                      {order.expanded ? 'Hide ▲' : 'Details ▼'}
                    </button>
                  </div>
                </div>

                {order.expanded && (
                  <div className="border-t border-stone-800 px-5 py-4 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div>
                        <p className="text-stone-500 mb-1 uppercase tracking-widest text-xs">Delivery Address</p>
                        <p className="text-stone-300">{order.delivery_address}</p>
                        <p className="text-stone-300">{order.delivery_city}, {order.delivery_state} — {order.delivery_pincode}</p>
                        {order.delivery_notes && <p className="text-stone-500 mt-1">Note: {order.delivery_notes}</p>}
                      </div>
                      <div>
                        <p className="text-stone-500 mb-1 uppercase tracking-widest text-xs">Customer</p>
                        <p className="text-stone-300">{order.customer_name}</p>
                        <p className="text-stone-400">{order.customer_email}</p>
                        <p className="text-stone-400">{order.customer_phone}</p>
                      </div>
                    </div>

                    {order.items && order.items.length > 0 && (
                      <div>
                        <p className="text-stone-500 text-xs uppercase tracking-widest mb-2">Items</p>
                        <div className="space-y-1.5">
                          {order.items.map((item) => (
                            <div key={item.id} className="flex items-center justify-between bg-stone-950 border border-stone-800 rounded-lg px-3 py-2">
                              <div>
                                <span className="text-stone-300 text-xs">{item.product_name} × {item.quantity}</span>
                                {item.variant_snapshot && Object.keys(item.variant_snapshot).length > 0 && (
                                  <span className="text-stone-500 text-xs ml-2">
                                    ({Object.entries(item.variant_snapshot).filter(([k]) => k !== 'variantName').map(([k, v]) => `${k}: ${v}`).join(', ')})
                                  </span>
                                )}
                              </div>
                              <span className="text-white text-xs font-medium">₹{Number(item.line_total ?? item.subtotal).toLocaleString('en-IN')}</span>
                            </div>
                          ))}
                        </div>
                        <div className="flex items-center justify-between mt-2 px-3">
                          <span className="text-stone-500 text-xs">Total (COD)</span>
                          <span className="text-white text-sm font-semibold">₹{Number(order.total_amount).toLocaleString('en-IN')}</span>
                        </div>
                      </div>
                    )}

                    {/* Order Timeline */}
                    {order.events && order.events.length > 0 && (
                      <div>
                        <p className="text-stone-500 text-xs uppercase tracking-widest mb-2">Order Timeline</p>
                        <div className="space-y-2">
                          {order.events.map((event) => (
                            <div key={event.id} className="flex items-start gap-3">
                              <div className="w-1.5 h-1.5 rounded-full bg-stone-600 mt-1.5 flex-shrink-0" />
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  {event.to_status && (
                                    <span className={`text-xs capitalize ${statusColors[event.to_status]?.split(' ')[0] ?? 'text-stone-400'}`}>
                                      {event.to_status}
                                    </span>
                                  )}
                                  {event.from_status && event.to_status && (
                                    <span className="text-stone-600 text-xs">(from {event.from_status})</span>
                                  )}
                                </div>
                                {event.notes && <p className="text-stone-500 text-xs">{event.notes}</p>}
                                <p className="text-stone-700 text-xs">{formatDate(event.created_at)} · {event.created_by}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
