'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';

export default function CartPage() {
  const { cart, updateItem, removeItem, loading } = useCart();
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-20 text-center">
        <h1 className="font-display text-3xl mb-4">Your bag</h1>
        <p className="text-ink/60 mb-6">Sign in to see items you&apos;ve added to your bag.</p>
        <Link href="/login" className="bg-brass text-ink px-7 py-3 inline-block hover:bg-brass-light">
          Sign in
        </Link>
      </div>
    );
  }

  if (loading && !cart) {
    return <div className="mx-auto max-w-4xl px-6 py-20 text-ink/60">Loading your bag…</div>;
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-20 text-center">
        <h1 className="font-display text-3xl mb-4">Your bag is empty</h1>
        <p className="text-ink/60 mb-6">Find something worth wearing.</p>
        <Link href="/products" className="bg-brass text-ink px-7 py-3 inline-block hover:bg-brass-light">
          Browse fragrances
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-14">
      <h1 className="font-display text-4xl mb-10">Your bag</h1>

      <div className="divide-y divide-ink/10 mb-10">
        {cart.items.map((item) => (
          <div key={item.id} className="flex gap-5 py-6">
            <div className="relative w-24 h-28 bg-white flex-shrink-0">
              {item.perfume_detail.primary_image ? (
                <Image
                  src={item.perfume_detail.primary_image}
                  alt={item.perfume_detail.name}
                  fill
                  className="object-contain p-2"
                />
              ) : null}
            </div>

            <div className="flex-1">
              <p className="text-xs uppercase tracking-wideish text-ink/50">{item.perfume_detail.brand.name}</p>
              <h3 className="font-display text-lg mb-1">{item.perfume_detail.name}</h3>
              <p className="text-sm text-ink/60 mb-3">${item.perfume_detail.price} each</p>

              <div className="flex items-center gap-4">
                <select
                  value={item.quantity}
                  onChange={(e) => updateItem(item.id, Number(e.target.value))}
                  className="border border-ink/20 px-3 py-1.5 text-sm focus-ring"
                >
                  {Array.from({ length: Math.min(item.perfume_detail.stock_quantity, 10) }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
                <button
                  onClick={() => removeItem(item.id)}
                  className="text-sm text-wine underline underline-offset-4"
                >
                  Remove
                </button>
              </div>
            </div>

            <p className="font-medium">${item.subtotal}</p>
          </div>
        ))}
      </div>

      <div className="flex justify-between items-center border-t border-ink/20 pt-6">
        <span className="text-ink/60">Subtotal</span>
        <span className="text-xl font-medium">${cart.total}</span>
      </div>
      <p className="text-sm text-ink/50 mb-8">Shipping and taxes calculated at checkout.</p>

      <Link href="/checkout" className="bg-brass text-ink px-7 py-3 inline-block hover:bg-brass-light">
        Proceed to checkout
      </Link>
    </div>
  );
}
