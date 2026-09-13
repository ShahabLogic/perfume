'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { Perfume } from '@/lib/types';

export default function AddToCartForm({ perfume }: { perfume: Perfume }) {
  const { user } = useAuth();
  const { addItem } = useCart();
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleAdd = async () => {
    if (!user) {
      router.push('/login');
      return;
    }
    setStatus('loading');
    try {
      await addItem(perfume.id, quantity);
      setStatus('done');
      setTimeout(() => setStatus('idle'), 1800);
    } catch (err: any) {
      setStatus('error');
      setErrorMsg(err?.response?.data?.quantity?.[0] || 'Could not add to bag.');
    }
  };

  if (!perfume.in_stock) {
    return (
      <button disabled className="bg-ink/20 text-ink/50 px-7 py-3 cursor-not-allowed">
        Sold out
      </button>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-4 mb-4">
        <label htmlFor="qty" className="text-sm text-ink/60">Quantity</label>
        <select
          id="qty"
          value={quantity}
          onChange={(e) => setQuantity(Number(e.target.value))}
          className="border border-ink/20 px-3 py-2 focus-ring"
        >
          {Array.from({ length: Math.min(perfume.stock_quantity, 10) }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>{n}</option>
          ))}
        </select>
      </div>

      <button
        onClick={handleAdd}
        disabled={status === 'loading'}
        className="bg-brass text-ink px-7 py-3 hover:bg-brass-light transition-colors focus-ring disabled:opacity-60"
      >
        {status === 'loading' ? 'Adding…' : status === 'done' ? 'Added to bag' : 'Add to bag'}
      </button>

      {status === 'error' && <p className="text-wine text-sm mt-2">{errorMsg}</p>}
    </div>
  );
}
