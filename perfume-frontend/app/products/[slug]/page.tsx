import Image from 'next/image';
import { notFound } from 'next/navigation';
import api from '@/lib/api';
import { Perfume } from '@/lib/types';
import AddToCartForm from '@/components/AddToCartForm';

async function getProduct(slug: string): Promise<Perfume | null> {
  try {
    const { data } = await api.get(`/catalog/perfumes/${slug}/`);
    return data;
  } catch {
    return null;
  }
}

export default async function ProductDetailPage({ params }: { params: { slug: string } }) {
  const perfume = await getProduct(params.slug);
  if (!perfume) notFound();

  const image = perfume.images?.[0]?.image || perfume.primary_image;

  return (
    <div className="mx-auto max-w-6xl px-6 py-14 grid md:grid-cols-2 gap-14">
      <div className="relative aspect-square bg-white">
        {image ? (
          <Image src={image} alt={perfume.name} fill className="object-contain p-10" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-ink/30 font-display italic">
            No image
          </div>
        )}
      </div>

      <div>
        <p className="text-xs uppercase tracking-wideish text-ink/50 mb-2">{perfume.brand.name}</p>
        <h1 className="font-display text-4xl mb-3">{perfume.name}</h1>
        <p className="text-ink/60 mb-6">
          {perfume.volume_ml}ml · {perfume.concentration.toUpperCase()} · {perfume.gender}
        </p>

        <div className="flex items-center gap-3 mb-8">
          <span className="text-2xl font-medium">${perfume.price}</span>
          {perfume.compare_at_price && (
            <span className="text-ink/40 line-through">${perfume.compare_at_price}</span>
          )}
          {perfume.average_rating && (
            <span className="text-sm text-ink/60 ml-3">★ {perfume.average_rating} / 5</span>
          )}
        </div>

        {perfume.description && (
          <p className="text-ink/80 mb-8 max-w-md leading-relaxed">{perfume.description}</p>
        )}

        <div className="grid grid-cols-3 gap-4 mb-8 text-sm max-w-md">
          {perfume.top_notes && (
            <div>
              <p className="text-ink/50 mb-1">Top</p>
              <p>{perfume.top_notes}</p>
            </div>
          )}
          {perfume.heart_notes && (
            <div>
              <p className="text-ink/50 mb-1">Heart</p>
              <p>{perfume.heart_notes}</p>
            </div>
          )}
          {perfume.base_notes && (
            <div>
              <p className="text-ink/50 mb-1">Base</p>
              <p>{perfume.base_notes}</p>
            </div>
          )}
        </div>

        <p className="text-sm text-ink/60 mb-6">
          {perfume.in_stock
            ? perfume.is_low_stock
              ? `Only ${perfume.stock_quantity} left in stock`
              : 'In stock'
            : 'Currently sold out'}
        </p>

        <AddToCartForm perfume={perfume} />

        {perfume.reviews && perfume.reviews.length > 0 && (
          <div className="mt-14 border-t border-ink/10 pt-8 max-w-md">
            <h2 className="font-display text-2xl mb-4">Reviews</h2>
            <ul className="space-y-4">
              {perfume.reviews.map((r) => (
                <li key={r.id} className="text-sm">
                  <p className="font-medium">{r.user} · ★ {r.rating}/5</p>
                  {r.comment && <p className="text-ink/70">{r.comment}</p>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
