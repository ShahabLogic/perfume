export default function Footer() {
  return (
    <footer className="bg-bottle text-parchment/70 mt-24">
      <div className="mx-auto max-w-6xl px-6 py-12 grid grid-cols-1 sm:grid-cols-3 gap-8 text-sm">
        <div>
          <p className="font-display italic text-xl text-parchment mb-3">Maison Noir</p>
          <p className="max-w-xs">
            Small-batch fragrances, sourced ingredients, and bottles worth keeping
            long after the scent fades.
          </p>
        </div>
        <div>
          <p className="text-parchment mb-3">Shop</p>
          <ul className="space-y-2">
            <li><a href="/products" className="hover:text-brass-light">All fragrances</a></li>
            <li><a href="/products?gender=women" className="hover:text-brass-light">For her</a></li>
            <li><a href="/products?gender=men" className="hover:text-brass-light">For him</a></li>
          </ul>
        </div>
        <div>
          <p className="text-parchment mb-3">Support</p>
          <ul className="space-y-2">
            <li><a href="/orders" className="hover:text-brass-light">Track an order</a></li>
            <li><a href="mailto:hello@maisonnoir.example" className="hover:text-brass-light">Contact us</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 text-center py-4 text-xs">
        © {new Date().getFullYear()} Maison Noir. All rights reserved.
      </div>
    </footer>
  );
}
