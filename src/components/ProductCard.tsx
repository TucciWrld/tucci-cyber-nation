import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import type { Product } from '../data/products';
import { formatPrice } from '../data/products';
import { StatusPill, cn } from './ui';

const accentBorder: Record<Product['accent'], string> = {
  amber: 'hover:border-amber-400/40',
  cyan: 'hover:border-cyan-400/40',
  lime: 'hover:border-lime-400/40',
};

export function ProductCard({ product, compact = false }: { product: Product; compact?: boolean }) {
  return (
    <Link
      to={`/product/${product.slug}`}
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025] transition-all duration-300 hover:-translate-y-1 hover:bg-white/[0.04]',
        accentBorder[product.accent],
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-ink-soft">
        <img
          src={product.cover}
          alt={`${product.title} cover`}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent" />
        <div className="absolute left-3 top-3">
          {product.badge && <StatusPill tone={product.free ? 'cyan' : product.accent}>{product.badge}</StatusPill>}
        </div>
        <div className="absolute bottom-3 right-3 text-right">
          <p className="font-mono text-[11px] font-bold text-bone">{formatPrice(product.price)}</p>
        </div>
      </div>

      <div className={cn('flex flex-1 flex-col p-5', compact && 'p-4')}>
        <h3 className="font-display text-[17px] font-bold leading-tight tracking-tight text-bone group-hover:text-amber-200">
          {product.title}
        </h3>
        <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-bone/50">{product.tagline}</p>
        <div className="mt-4 flex items-center justify-between border-t border-white/[0.07] pt-3">
          <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-bone/35">{product.fileLabel}</span>
          <ArrowUpRight size={15} className="text-bone/30 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-amber-300" />
        </div>
      </div>
    </Link>
  );
}
