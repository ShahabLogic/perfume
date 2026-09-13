'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const [open, setOpen] = useState(false);

  return (
    <header className="bg-bottle text-parchment sticky top-0 z-40">
      <div className="mx-auto max-w-6xl px-6 flex items-center justify-between h-16">
        <Link href="/" className="font-display italic text-2xl tracking-wide">
          Maison Noir
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-sm">
          <Link href="/products" className="hover:text-brass-light transition-colors focus-ring rounded">
            Fragrances
          </Link>
          <Link href="/products?gender=women" className="hover:text-brass-light transition-colors focus-ring rounded">
            For her
          </Link>
          <Link href="/products?gender=men" className="hover:text-brass-light transition-colors focus-ring rounded">
            For him
          </Link>
          <Link href="/orders" className="hover:text-brass-light transition-colors focus-ring rounded">
            Orders
          </Link>
        </nav>

        <div className="flex items-center gap-5 text-sm">
          <Link href="/cart" className="relative hover:text-brass-light transition-colors focus-ring rounded">
            Bag
            {cart && cart.item_count > 0 && (
              <span className="absolute -top-2 -right-3 bg-brass text-ink text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {cart.item_count}
              </span>
            )}
          </Link>

          {user ? (
            <button onClick={logout} className="hover:text-brass-light transition-colors focus-ring rounded">
              Sign out
            </button>
          ) : (
            <Link href="/login" className="hover:text-brass-light transition-colors focus-ring rounded">
              Sign in
            </Link>
          )}

          <button
            className="md:hidden focus-ring rounded"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
          >
            <span className="block w-5 h-px bg-parchment mb-1" />
            <span className="block w-5 h-px bg-parchment mb-1" />
            <span className="block w-5 h-px bg-parchment" />
          </button>
        </div>
      </div>

      {open && (
        <nav className="md:hidden flex flex-col gap-1 px-6 pb-4 text-sm bg-bottle">
          <Link href="/products" className="py-2 border-t border-white/10">Fragrances</Link>
          <Link href="/products?gender=women" className="py-2 border-t border-white/10">For her</Link>
          <Link href="/products?gender=men" className="py-2 border-t border-white/10">For him</Link>
          <Link href="/orders" className="py-2 border-t border-white/10">Orders</Link>
        </nav>
      )}
    </header>
  );
}
