'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';

const initialForm = {
  shipping_full_name: '',
  shipping_line1: '',
  shipping_line2: '',
  shipping_city: '',
  shipping_state: '',
  shipping_postal_code: '',
  shipping_country: '',
  shipping_phone: '',
  notes: '',
};

export default function CheckoutPage() {
  const { cart, refreshCart } = useCart();
  const { user } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState(initialForm);
  const [paymentMethod, setPaymentMethod] = useState<'stripe' | 'cod'>('stripe');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!user) {
    router.push('/login');
    return null;
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-20 text-center">
        <h1 className="font-display text-3xl mb-4">Nothing to check out</h1>
        <p className="text-ink/60">Your bag is empty.</p>
      </div>
    );
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const { data: order } = await api.post('/orders/checkout/', {
        ...form,
        shipping_fee: 5,
      });
      await refreshCart();

      if (paymentMethod === 'stripe') {
        const { data } = await api.post('/payments/create-checkout-session/', { order_id: order.id });
        window.location.href = data.checkout_url;
      } else {
        router.push(`/orders/${order.id}`);
      }
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Could not place your order. Please check the form and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-6 py-14">
      <h1 className="font-display text-4xl mb-10">Checkout</h1>

      <form onSubmit={handleSubmit} className="space-y-5 mb-10">
        <div className="grid sm:grid-cols-2 gap-5">
          <Input label="Full name" name="shipping_full_name" value={form.shipping_full_name} onChange={handleChange} required />
          <Input label="Phone" name="shipping_phone" value={form.shipping_phone} onChange={handleChange} />
        </div>
        <Input label="Address line 1" name="shipping_line1" value={form.shipping_line1} onChange={handleChange} required />
        <Input label="Address line 2 (optional)" name="shipping_line2" value={form.shipping_line2} onChange={handleChange} />
        <div className="grid sm:grid-cols-3 gap-5">
          <Input label="City" name="shipping_city" value={form.shipping_city} onChange={handleChange} required />
          <Input label="State / Province" name="shipping_state" value={form.shipping_state} onChange={handleChange} />
          <Input label="Postal code" name="shipping_postal_code" value={form.shipping_postal_code} onChange={handleChange} required />
        </div>
        <Input label="Country" name="shipping_country" value={form.shipping_country} onChange={handleChange} required />

        <div>
          <label className="block text-sm text-ink/60 mb-1">Order notes (optional)</label>
          <textarea
            name="notes"
            value={form.notes}
            onChange={handleChange}
            rows={3}
            className="w-full border border-ink/20 px-4 py-2 focus-ring"
          />
        </div>

        <fieldset className="border border-ink/20 p-4">
          <legend className="text-sm text-ink/60 px-1">Payment method</legend>
          <label className="flex items-center gap-2 mb-2">
            <input type="radio" checked={paymentMethod === 'stripe'} onChange={() => setPaymentMethod('stripe')} />
            Pay by card (Stripe)
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} />
            Cash on delivery
          </label>
        </fieldset>

        {error && <p className="text-wine text-sm">{error}</p>}

        <div className="flex justify-between items-center border-t border-ink/20 pt-6">
          <span className="text-ink/60">Total (incl. $5 shipping)</span>
          <span className="text-xl font-medium">${(parseFloat(cart.total) + 5).toFixed(2)}</span>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="bg-brass text-ink px-7 py-3 hover:bg-brass-light transition-colors focus-ring disabled:opacity-60"
        >
          {submitting ? 'Placing order…' : 'Place order'}
        </button>
      </form>
    </div>
  );
}

function Input({
  label,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <div>
      <label className="block text-sm text-ink/60 mb-1">{label}</label>
      <input {...props} className="w-full border border-ink/20 px-4 py-2 focus-ring" />
    </div>
  );
}
