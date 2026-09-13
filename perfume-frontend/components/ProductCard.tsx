import Link from 'next/link';
import Image from 'next/image';
import { Perfume } from '@/lib/types';

export default function ProductCard({ perfume }: { perfume: Perfume }) {
  return (
    <Link
      href={`/products/${perfume.slug}`}
      className="group block focus-ring rounded"
    >
      <div className="relative aspect-[4/5] bg-white overflow-hidden mb-3">
        {perfume.primary_image ? (
          <Image
            src={perfume.primary_image}
            alt={perfume.name}
            fill
            className="object-contain p-6 transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-ink/30 font-display italic">
            No image
          </div>
        )}
        {perfume.discount_percent > 0 && (
          <span className="absolute top-3 left-3 bg-wine text-parchment text-xs px-2 py-1">
            -{perfume.discount_percent}%
          </span>
        )}
        {!perfume.in_stock && (
          <span className="absolute top-3 right-3 bg-ink/80 text-parchment text-xs px-2 py-1">
            Sold out
          </span>
        )}
      </div>
      <p className="text-xs uppercase tracking-wideish text-ink/50">{perfume.brand.name}</p>
      <h3 className="font-display text-lg leading-snug">{perfume.name}</h3>
      <p className="text-sm text-ink/60 mb-1">{perfume.volume_ml}ml · {perfume.concentration.toUpperCase()}</p>
      <div className="flex items-center gap-2">
        <span className="font-medium">${perfume.price}</span>
        {perfume.compare_at_price && (
          <span className="text-sm text-ink/40 line-through">${perfume.compare_at_price}</span>
        )}
      </div>
    </Link>
  );
}
