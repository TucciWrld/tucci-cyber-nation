import { useMemo, useState } from 'react';
import { PRICING_NOTE } from '../data/products';
import { useCatalogue } from '../lib/catalogue';
import { ProductCard } from '../components/ProductCard';
import { Reveal, Eyebrow, StatusPill } from '../components/ui';
import { config } from '../lib/config';
import { cn } from '../components/ui';

const filters = [
  { id: 'all', label: 'All' },
  { id: 'kit', label: 'Kits' },
  { id: 'planner', label: 'Planners' },
  { id: 'templates', label: 'Templates' },
  { id: 'freebie', label: 'Free' },
] as const;

type FilterId = (typeof filters)[number]['id'];

export function Store() {
  const products = useCatalogue();
  const [filter, setFilter] = useState<FilterId>('all');
  const list = useMemo(() => (filter === 'all' ? products : products.filter((p) => p.kind === filter)), [filter]);

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[460px] bg-grid" />
      <div className="pointer-events-none absolute left-1/2 top-0 h-72 w-72 -translate-x-1/2 glow-amber" />

      <div className="relative mx-auto max-w-7xl px-4 pb-24 pt-32 sm:px-6 lg:px-8 lg:pt-36">
        <div className="max-w-3xl">
          <Eyebrow>The store</Eyebrow>
          <h1 className="mt-4 font-display text-4xl font-extrabold leading-[0.98] tracking-tight text-bone sm:text-5xl lg:text-6xl">
            Tools for the <span className="font-serif-ed font-normal italic gradient-text">independent</span> route.
          </h1>
          <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-bone/55">
            Four practical products. No subscriptions or upsell maze. Prices shown are placeholders while checkout is being prepared.
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-4 rounded-xl border border-cyan-400/20 bg-cyan-400/[0.04] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <StatusPill tone="cyan">Preview</StatusPill>
            <p className="max-w-2xl text-[12px] leading-relaxed text-bone/45">{PRICING_NOTE} {config.pricingDisclaimer}</p>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={cn(
                'rounded-full border px-4 py-2 font-mono text-[9px] uppercase tracking-[0.18em] transition-colors',
                filter === f.id
                  ? 'border-amber-400/50 bg-amber-400/15 text-amber-200'
                  : 'border-white/10 bg-white/[0.02] text-bone/45 hover:border-white/25 hover:text-bone/80',
              )}
            >
              {f.label}
              <span className="ml-2 text-bone/25">{f.id === 'all' ? products.length : products.filter((p) => p.kind === f.id).length}</span>
            </button>
          ))}
        </div>

        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((p, i) => (
            <Reveal key={p.slug} delay={i * 60}>
              <ProductCard product={p} />
            </Reveal>
          ))}
        </div>

        {list.length === 0 && (
          <p className="mt-16 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-bone/35">Nothing in this category yet.</p>
        )}

        <div id="faq" className="mt-20 grid gap-8 border-t border-white/10 pt-12 md:grid-cols-3">
          {[
            { t: 'Delivery', d: 'After checkout is connected, paid purchases will appear in your account library.' },
            { t: 'Licence', d: 'Personal and paid client work. No resale or redistribution of the source files.' },
            { t: 'Refunds', d: 'Digital goods are final sale once downloaded; if a file is broken, we fix or refund it.' },
          ].map((x) => (
            <div key={x.t}>
              <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-amber-300/70">{x.t}</p>
              <p className="mt-2 text-[13px] leading-relaxed text-bone/45">{x.d}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
