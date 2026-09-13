# Maison Noir — Perfume Store Backend (Django + DRF)

A REST API covering the standard modules of an e-commerce store:

- **Accounts** — JWT auth (register/login/refresh), profile, saved addresses
- **Catalog** — brands, categories, perfumes, product images, reviews, **stock tracking with an audit trail (`StockMovement`)**
- **Orders** — cart, checkout, order history, staff status updates
- **Payments** — Stripe Checkout session creation + webhook, with a Cash-on-Delivery fallback

Everything is exposed as a DRF API and is also fully manageable from the Django admin (`/admin/`).

## Setup

```bash
python -m venv venv
source venv/bin/activate        # venv\Scripts\activate on Windows
pip install -r requirements.txt

cp .env.example .env             # edit values, especially SECRET_KEY and Stripe keys
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

API is served at `http://localhost:8000/api/`, admin at `http://localhost:8000/admin/`.

By default it uses SQLite. To use Postgres instead, set `DATABASE_HOST` (and the other `DATABASE_*`
vars) in `.env` — `settings.py` switches automatically.

## Key endpoints

| Module   | Endpoint                                          | Notes |
|----------|----------------------------------------------------|-------|
| Auth     | `POST /api/auth/register/`                         | create account |
| Auth     | `POST /api/auth/login/`                             | returns `access` + `refresh` JWT |
| Auth     | `POST /api/auth/token/refresh/`                     | refresh access token |
| Auth     | `GET/PATCH /api/auth/me/`                           | current user profile |
| Catalog  | `GET /api/catalog/perfumes/`                        | filters: `brand__slug`, `category__slug`, `gender`, `concentration`, `price__gte/lte`, `search`, `in_stock=true` |
| Catalog  | `GET /api/catalog/perfumes/<slug>/`                 | product detail |
| Catalog  | `GET /api/catalog/perfumes/featured/`               | homepage picks |
| Catalog  | `POST /api/catalog/perfumes/<slug>/adjust_stock/`   | staff-only: restock / adjust / write-off, logged to `StockMovement` |
| Catalog  | `GET /api/catalog/perfumes/low_stock/`              | staff-only: perfumes at/under their low-stock threshold |
| Catalog  | `POST /api/catalog/perfumes/<slug>/review/`         | authenticated review submission |
| Orders   | `GET/POST /api/orders/cart/`, `.../add_item/`, `.../items/<id>/`, `.../items/<id>/remove/`, `.../clear/` | cart CRUD |
| Orders   | `POST /api/orders/checkout/`                        | turns the cart into an `Order`, deducts stock |
| Orders   | `GET /api/orders/`, `GET /api/orders/<id>/`         | order history |
| Orders   | `POST /api/orders/<id>/update_status/`              | staff-only: pending → paid → shipped → delivered, etc. |
| Payments | `POST /api/payments/create-checkout-session/`       | body `{ "order_id": <id> }`, returns Stripe `checkout_url` |
| Payments | `POST /api/payments/webhook/stripe/`                | point your Stripe webhook here |
| Payments | `GET /api/payments/status/<order_id>/`              | check payment status |

## Stock model

`Perfume.stock_quantity` is the live count. Every change to it — sales, restocks, manual
adjustments, damage write-offs — is recorded as a `StockMovement` row, so you always have an
audit trail of *why* the number is what it is. Checkout automatically creates a `sale`
movement per line item.

## Payments

Stripe Checkout is used in "redirect" mode: the frontend calls
`create-checkout-session`, redirects the browser to the returned URL, and Stripe redirects
back to `FRONTEND_URL/orders/<id>?payment=success|cancelled`. The webhook is what actually
marks the order `paid` — don't rely on the redirect alone in production, since the browser
redirect can be interrupted.

For local webhook testing, use the Stripe CLI:

```bash
stripe listen --forward-to localhost:8000/api/payments/webhook/stripe/
```

## Deployment notes

- Set `DEBUG=False`, a real `SECRET_KEY`, and proper `ALLOWED_HOSTS` in production.
- Switch to Postgres via the `DATABASE_*` env vars.
- Serve with `gunicorn perfume_project.wsgi` behind Nginx, and configure `MEDIA_ROOT` to
  persistent storage (or S3) for product images.
