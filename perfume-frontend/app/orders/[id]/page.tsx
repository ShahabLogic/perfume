'use client';

import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import api from '@/lib/api';
import { Order } from '@/lib/types';

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const paymentFlag = searchParams.get('payment');
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/orders/${id}/`)
      .then((res) => setOrder(res.data))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="mx-auto max-w-3xl px-6 py-20 text-ink/60">Loading order…</div>;
  if (!order) return <div className="mx-auto max-w-3xl px-6 py-20 text-ink/60">Order not found.</div>;

  return (
    <div className="mx-auto max-w-3xl px-6 py-14">
      {paymentFlag === 'success' && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 mb-8 text-sm">
          Payment received — thank you! Your order is being prepared.
        </div>
      )}
      {paymentFlag === 'cancelled' && (
        <div className="bg-wine/10 border border-wine/30 text-wine px-4 py-3 mb-8 text-sm">
          Payment was not completed. You can retry from your order history.
        </div>
      )}

      <div className="flex justify-between items-start mb-10">
        <div>
          <h1 className="font-display text-3xl mb-1">{order.order_number}</h1>
          <p className="text-ink/50 text-sm">Placed {new Date(order.created_at).toLocaleString()}</p>
        </div>
        <span className="capitalize bg-bottle text-parchment text-sm px-4 py-1.5">{order.status}</span>
      </div>

      <div className="grid sm:grid-cols-2 gap-10 mb-10">
        <div>
          <h2 className="text-sm text-ink/50 mb-2">Shipping to</h2>
          <p>{order.shipping_full_name}</p>
          <p>{order.shipping_line1}</p>
          {order.shipping_line2 && <p>{order.shipping_line2}</p>}
          <p>{order.shipping_city}, {order.shipping_state} {order.shipping_postal_code}</p>
          <p>{order.shipping_country}</p>
        </div>
        {order.tracking_number && (
          <div>
            <h2 className="text-sm text-ink/50 mb-2">Tracking</h2>
            <p>{order.tracking_number}</p>
          </div>
        )}
      </div>

      <div className="divide-y divide-ink/10 mb-8">
        {order.items.map((item) => (
          <div key={item.id} className="flex justify-between py-4">
            <div>
              <p>{item.perfume_name}</p>
              <p className="text-sm text-ink/50">Qty {item.quantity} · ${item.unit_price} each</p>
            </div>
            <p className="font-medium">${item.subtotal}</p>
          </div>
        ))}
      </div>

      <div className="space-y-1 text-sm max-w-xs ml-auto">
        <div className="flex justify-between"><span className="text-ink/60">Subtotal</span><span>${order.subtotal}</span></div>
        <div className="flex justify-between"><span className="text-ink/60">Shipping</span><span>${order.shipping_fee}</span></div>
        <div className="flex justify-between font-medium text-base border-t border-ink/20 pt-2 mt-2">
          <span>Total</span><span>${order.total}</span>
        </div>
      </div>
    </div>
  );
}
