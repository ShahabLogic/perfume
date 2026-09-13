import api from '@/lib/api';
import { Perfume, PaginatedResponse } from '@/lib/types';
import ProductCard from '@/components/ProductCard';

interface SearchParams {
  gender?: string;
  concentration?: string;
  search?: string;
  ordering?: string;
}

async function getProducts(params: SearchParams): Promise<PaginatedResponse<Perfume>> {
  try {
    const { data } = await api.get('/catalog/perfumes/', { params });
    return data;
  } catch {
    return { count: 0, next: null, previous: null, results: [] };
  }
}

export default async function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const data = await getProducts(searchParams);

  const filterLink = (params: Partial<SearchParams>) => {
    const merged = { ...searchParams, ...params };
    const qs = new URLSearchParams(
      Object.entries(merged).filter(([, v]) => v) as [string, string][]
    ).toString();
    return `/products${qs ? `?${qs}` : ''}`;
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-14">
      <h1 className="font-display text-4xl mb-2">Fragrances</h1>
      <p className="text-ink/60 mb-8">{data.count} bottle{data.count === 1 ? '' : 's'} in the collection</p>

      <div className="flex flex-wrap gap-3 mb-10 text-sm">
        <a href={filterLink({ gender: undefined })} className="px-4 py-2 border border-ink/20 hover:border-brass">All</a>
        <a href={filterLink({ gender: 'women' })} className="px-4 py-2 border border-ink/20 hover:border-brass">For her</a>
        <a href={filterLink({ gender: 'men' })} className="px-4 py-2 border border-ink/20 hover:border-brass">For him</a>
        <a href={filterLink({ gender: 'unisex' })} className="px-4 py-2 border border-ink/20 hover:border-brass">Unisex</a>
        <span className="mx-2 border-l border-ink/20" />
        <a href={filterLink({ concentration: 'edp' })} className="px-4 py-2 border border-ink/20 hover:border-brass">EDP</a>
        <a href={filterLink({ concentration: 'edt' })} className="px-4 py-2 border border-ink/20 hover:border-brass">EDT</a>
        <a href={filterLink({ concentration: 'attar' })} className="px-4 py-2 border border-ink/20 hover:border-brass">Attar</a>
      </div>

      {data.results.length === 0 ? (
        <p className="text-ink/60">No fragrances match those filters yet.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-x-6 gap-y-12">
          {data.results.map((p) => (
            <ProductCard key={p.id} perfume={p} />
          ))}
        </div>
      )}
    </div>
  );
}
