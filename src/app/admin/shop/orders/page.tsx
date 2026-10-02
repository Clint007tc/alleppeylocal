'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';

interface OrderItem {
  id: string;
  product_name: string;
  product_price: number;
  quantity: number;
  subtotal: number;
  shop_id: string;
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
  total_amount: number;
  currency: string;
  admin_notes?: string;
  created_at: string;
  items?: OrderItem[];
  expanded?: boolean;
}

const STATUS_OPTIONS = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

const statusColors: Record<string, string> = {
  pending: 'text-amber-400 border-amber-800 bg-amber-950/30',
  confirmed: 'text-blue-400 border-blue-800 bg-blue-950/30',
  processing: 'text-violet-400 border-violet-800 bg-violet-950/30',
  shipped: 'text-sky-400 border-sky-800 bg-sky-950/30',
  delivered: 'text-emerald-400 border-emerald-800 bg-emerald-950/30',
  cancelled: 'text-red-400 border-red-800 bg-red-950/30',
};

export default function AdminShopOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [saving, setSaving] = useState('');

  const load = useCallback(async () => {
    try {
      const url = statusFilter === 'all' ? '/api/admin/shop/orders' : `/api/admin/shop/orders?status=${statusFilter}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to load orders');
      const data = await res.json();
      setOrders(data?.orders ?? []);
    } catch {
      setError('Unable to load orders.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => { load(); }, [load]);

  const loadItems = async (orderId: string) => {
    const res = await fetch(`/api/admin/shop/orders?orderId=${orderId}`);
    const data = await res.json();
    setOrders((prev) => prev.map((o) => o.id === orderId ? { ...o, items: data?.items ?? [], expanded: true } : o));
  };

  const toggleExpand = (order: Order) => {
    if (order.expanded) {
      setOrders((prev) => prev.map((o) => o.id === order.id ? { ...o, expanded: false } : o));
    } else {
      loadItems(order.id);
    }
  };

  const updateStatus = async (orderId: string, status: string) => {
    setSaving(orderId);
    await fetch('/api/admin/shop/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: orderId, status }),
    });
    await load();
    setSaving('');
  };

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-white text-xl font-semibold">Shop Orders</h1>
          <p className="text-stone-500 text-sm mt-0.5">Cash on Delivery orders from the Local Market</p>
        </div>
        <Link href="/admin/shop" className="bg-stone-800 hover:bg-stone-700 text-stone-300 text-sm px-4 py-2 rounded-md transition-colors">
          ← Shops
        </Link>
      </div>

      {/* Status filter */}
      <div className="flex flex-wrap gap-2 mb-6">
        {['all', ...STATUS_OPTIONS].map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-colors capitalize ${statusFilter === s ? 'bg-amber-700 text-white border-amber-700' : 'text-stone-400 border-stone-700 hover:border-stone-500'}`}
          >
            {s}
          </button>
        ))}
      </div>

      {error && (
        <div className="bg-red-950/50 border border-red-800 rounded-lg px-4 py-3 text-red-400 text-sm mb-4">{error}</div>
      )}

      {loading ? (
        <div className="text-stone-500 text-sm">Loading…</div>
      ) : orders?.length === 0 ? (
        <div className="text-stone-600 text-sm">No orders found.</div>
      ) : (
        <div className="space-y-3">
          {orders?.map((order) => (
            <div key={order?.id} className="bg-stone-900 border border-stone-800 rounded-xl overflow-hidden">
              <div className="flex items-start gap-4 px-5 py-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="text-white font-mono text-sm font-medium">{order?.order_reference}</span>
                    <span className={`text-xs rounded-full px-2 py-0.5 border capitalize ${statusColors[order?.status] ?? 'text-stone-400 border-stone-700'}`}>
                      {order?.status}
                    </span>
                  </div>
                  <p className="text-stone-300 text-xs">{order?.customer_name} · {order?.customer_phone}</p>
                  <p className="text-stone-500 text-xs">{order?.delivery_city}, {order?.delivery_state} {order?.delivery_pincode}</p>
                  <p className="text-stone-600 text-xs mt-0.5">{formatDate(order?.created_at)}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0 flex-wrap justify-end">
                  <span className="text-white text-sm font-semibold">₹{Number(order?.total_amount).toLocaleString('en-IN')}</span>
                  <select
                    value={order?.status}
                    onChange={(e) => updateStatus(order.id, e.target.value)}
                    disabled={saving === order.id}
                    className="bg-stone-800 border border-stone-700 text-stone-300 text-xs rounded px-2 py-1 focus:outline-none focus:border-stone-500"
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s} className="capitalize">{s}</option>
                    ))}
                  </select>
                  <button
                    onClick={() => toggleExpand(order)}
                    className="text-xs text-stone-500 hover:text-white transition-colors px-2 py-1 rounded border border-stone-700"
                  >
                    {order?.expanded ? 'Hide ▲' : 'Details ▼'}
                  </button>
                </div>
              </div>

              {order?.expanded && (
                <div className="border-t border-stone-800 px-5 py-4 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <p className="text-stone-500 mb-1">Delivery Address</p>
                      <p className="text-stone-300">{order?.delivery_address}</p>
                      <p className="text-stone-300">{order?.delivery_city}, {order?.delivery_state} — {order?.delivery_pincode}</p>
                      {order?.delivery_notes && <p className="text-stone-500 mt-1">Note: {order.delivery_notes}</p>}
                    </div>
                    <div>
                      <p className="text-stone-500 mb-1">Customer</p>
                      <p className="text-stone-300">{order?.customer_name}</p>
                      <p className="text-stone-400">{order?.customer_email}</p>
                      <p className="text-stone-400">{order?.customer_phone}</p>
                    </div>
                  </div>

                  {order?.items && order.items.length > 0 && (
                    <div>
                      <p className="text-stone-500 text-xs mb-2">Items</p>
                      <div className="space-y-1.5">
                        {order?.items?.map((item) => (
                          <div key={item?.id} className="flex items-center justify-between bg-stone-950 border border-stone-800 rounded-lg px-3 py-2">
                            <span className="text-stone-300 text-xs">{item?.product_name} × {item?.quantity}</span>
                            <span className="text-white text-xs font-medium">₹{Number(item?.subtotal).toLocaleString('en-IN')}</span>
                          </div>
                        ))}
                      </div>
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
