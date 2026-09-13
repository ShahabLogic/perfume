# Maison Noir — Perfume Storefront (Next.js + TypeScript)

Customer-facing storefront for the Django backend: browsing, product detail, cart,
checkout (Stripe or cash-on-delivery), order history, and auth.

## Setup

```bash
npm install
cp .env.local.example .env.local     # set NEXT_PUBLIC_API_URL to your backend, e.g. http://localhost:8000/api
npm run dev
```

Runs at `http://localhost:3000`. Make sure the Django backend is running at the URL in
`.env.local`, and that `CORS_ALLOWED_ORIGINS` in the backend's `.env` includes this frontend's URL.

## Structure

- `app/` — Next.js App Router pages: home, `/products`, `/products/[slug]`, `/cart`,
  `/checkout`, `/orders`, `/orders/[id]`, `/login`, `/register`
- `context/AuthContext.tsx` — JWT auth (access token in a short-lived cookie, refresh token
  in a longer-lived cookie, silent refresh via an axios interceptor)
- `context/CartContext.tsx` — server-backed cart (each authenticated user has one cart on
  the backend; this just keeps a client-side mirror in sync)
- `lib/api.ts` — axios instance with auth header + auto token-refresh
- `components/` — Navbar, Footer, ProductCard, AddToCartForm

## Notes

- Auth tokens are stored in cookies via `js-cookie`. For production, consider moving to
  httpOnly cookies set by a Next.js route handler instead of client-readable cookies.
- The checkout flow creates the `Order` first (deducting stock), then requests a Stripe
  Checkout session and redirects the browser to Stripe. Stripe redirects back to
  `/orders/<id>?payment=success` — the actual "paid" status is set by the backend webhook,
  not the redirect, so don't assume payment succeeded just because the user lands back here.
- Styling uses Tailwind with a small custom palette (see `tailwind.config.ts`): a deep
  "bottle" green, warm "brass" accent, "parchment" background, and "wine" for
  alerts/discounts — swap these for your own brand colors in one place.
