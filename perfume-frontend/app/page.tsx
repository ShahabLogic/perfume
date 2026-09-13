import api from '@/lib/api';
import { Perfume } from '@/lib/types';
import ProductCard from '@/components/ProductCard';

async function getFeatured(): Promise<Perfume[]> {
  try {
    const { data } = await api.get('/catalog/perfumes/featured/');
    return data;
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const featured = await getFeatured();

  return (
    <div>
      {/* Hero */}
      <section className="bg-bottle text-parchment">
        <div className="mx-auto max-w-6xl px-6 py-24 grid md:grid-cols-2 gap-12 items-center">
          <div>
            <p className="text-brass-light mb-4 text-sm">A house of scent, since the smallest batch</p>
            <h1 className="font-display italic text-5xl sm:text-6xl leading-[1.05] mb-6">
              Wear something
              <br />
              worth noticing.
            </h1>
            <p className="text-parchment/70 max-w-md mb-8">
              Eau de parfum, attars, and layering oils built from real ingredients
              and honest concentrations — no filler, no guesswork on what&apos;s in the bottle.
            </p>
            <a
              href="/products"
              className="inline-block bg-brass text-ink px-7 py-3 hover:bg-brass-light transition-colors focus-ring"
            >
              Browse the collection
            </a>
          </div>
          <div className="relative h-72 md:h-96">
            <div className="absolute inset-0 bg-gradient-to-tr from-brass/20 via-transparent to-transparent rounded-full blur-3xl" />
            <div className="relative h-full flex items-center justify-center">
              <div className="w-40 h-64 md:w-48 md:h-80 bg-parchment/10 border border-brass-light/40 rounded-t-3xl rounded-b-md backdrop-blur-sm flex items-end justify-center pb-6">
                <span className="font-display italic text-brass-light text-sm">No. 001</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="flex items-end justify-between mb-8">
          <h2 className="font-display text-3xl">Featured this season</h2>
          <a href="/products" className="text-sm underline underline-offset-4 hover:text-brass">
            View all
          </a>
        </div>

        {featured.length === 0 ? (
          <p className="text-ink/60">
            No featured fragrances yet — mark a product as &quot;featured&quot; in the admin panel to show it here.
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-x-6 gap-y-10">
            {featured.map((p) => (
              <ProductCard key={p.id} perfume={p} />
            ))}
          </div>
        )}
      </section>

      {/* Values strip */}
      <section className="bg-parchment border-y border-ink/10">
        <div className="mx-auto max-w-6xl px-6 py-14 grid sm:grid-cols-3 gap-8 text-sm">
          <div>
            <p className="font-display text-lg mb-2">Real concentrations</p>
            <p className="text-ink/60">Every listing states EDP, EDT, or attar plainly — no vague &quot;fragrance spray&quot; labels.</p>
          </div>
          <div>
            <p className="font-display text-lg mb-2">Small, tracked batches</p>
            <p className="text-ink/60">Stock is counted bottle by bottle, so what you order is what ships.</p>
          </div>
          <div>
            <p className="font-display text-lg mb-2">Straightforward returns</p>
            <p className="text-ink/60">Unopened bottles within 14 days, no questions about &quot;why.&quot;</p>
          </div>
        </div>
      </section>
    </div>
  );
}
