'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { Order } from '@/lib/types';

const statusColor: Record<string, string> = {
  pending: 'text-brass',
  paid: 'text-bottle',
  processing: 'text-bottle',
  shipped: 'text-bottle',
  delivered: 'text-green-700',
  cancelled: 'text-wine',
  refunded: 'text-wine',
};

export default function OrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && user) {
      api.get('/orders/').then((res) => {
        setOrders(res.data.results || res.data);
        setLoading(false);
      }).catch(() => setLoading(false));
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [authLoading, user]);

  if (!authLoading && !user) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-20 text-center">
        <h1 className="font-display text-3xl mb-4">Your orders</h1>
        <p className="text-ink/60 mb-6">Sign in to view your order history.</p>
        <Link href="/login" className="bg-brass text-ink px-7 py-3 inline-block hover:bg-brass-light">
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-14">
      <h1 className="font-display text-4xl mb-10">Your orders</h1>

      {loading ? (
        <p className="text-ink/60">Loading…</p>
      ) : orders.length === 0 ? (
        <p className="text-ink/60">No orders yet.</p>
      ) : (
        <div className="divide-y divide-ink/10">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/orders/${order.id}`}
              className="flex justify-between items-center py-5 hover:bg-white/40 px-2 -mx-2 focus-ring"
            >
              <div>
                <p className="font-medium">{order.order_number}</p>
                <p className="text-sm text-ink/50">{new Date(order.created_at).toLocaleDateString()}</p>
              </div>
              <div className="text-right">
                <p className={`text-sm font-medium capitalize ${statusColor[order.status] || ''}`}>{order.status}</p>
                <p className="text-ink/70">${order.total}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
