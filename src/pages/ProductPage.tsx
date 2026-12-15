import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Check, Download, FileText, Lock, ShieldCheck, Sparkles } from 'lucide-react';
import { formatPrice } from '../data/products';
import { useCatalogue } from '../lib/catalogue';
import { Modal } from '../components/Modal';
import { WaitlistForm } from '../components/WaitlistForm';
import { DownloadButton } from '../components/DownloadButton';
import { ProductCard } from '../components/ProductCard';
import { Reveal, StatusPill } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { hasAccess, listPurchases, type Purchase } from '../lib/api';
import { config } from '../lib/config';

export function ProductPage() {
  const { slug = '' } = useParams();
  const catalogue = useCatalogue();
  const product = catalogue.find((p) => p.slug === slug);
  const { account } = useAuth();
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    setPurchases([]);
    if (account) listPurchases().then(setPurchases).catch(() => setPurchases([]));
  }, [slug, account]);

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 pb-24 pt-40 text-center">
        <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-amber-300/70">404</p>
        <h1 className="mt-4 font-display text-4xl font-extrabold text-bone">That product moved.</h1>
        <p className="mt-3 text-sm text-bone/50">It may have been renamed. Everything current is in the store.</p>
        <Link to="/store" className="mt-8 inline-flex h-11 items-center gap-2 rounded-xl bg-bone px-5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-ink">
          Back to the store <ArrowUpRight size={14} />
        </Link>
      </div>
    );
  }

  const unlocked = hasAccess(product, purchases);
  const related = catalogue.filter((p) => p.slug !== product.slug).slice(0, 3);

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-grid" />

      <div className="relative mx-auto max-w-7xl px-4 pb-24 pt-28 sm:px-6 lg:px-8 lg:pt-32">
        <Link to="/store" className="inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.2em] text-bone/40 hover:text-amber-300">
          <ArrowLeft size={12} /> Store
        </Link>

        <div className="mt-7 grid gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:items-start">
          {/* COVER */}
          <Reveal>
            <div className="relative">
              <img src={product.cover} alt={`${product.title} cover`} className="w-full rounded-2xl border border-white/10 object-cover shadow-[0_30px_90px_rgba(0,0,0,0.5)]" />
              <div className="mt-4 flex flex-wrap gap-2">
                <StatusPill tone="muted">{product.fileLabel}</StatusPill>
                <StatusPill tone="muted">{product.fileSize}</StatusPill>
                <StatusPill tone="muted">Updated {product.updated}</StatusPill>
              </div>
            </div>
          </Reveal>

          {/* DETAILS */}
          <Reveal delay={80}>
            <div className="flex flex-wrap items-center gap-2">
              {product.badge && <StatusPill tone={product.free ? 'cyan' : product.accent}>{product.badge}</StatusPill>}
              <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-bone/30">Digital download</span>
            </div>

            <h1 className="mt-4 font-display text-4xl font-extrabold leading-[1.02] tracking-tight text-bone sm:text-5xl">{product.title}</h1>
            <p className="mt-3 font-serif-ed text-xl italic text-amber-200/85">{product.tagline}</p>
            <p className="mt-5 text-[15px] leading-relaxed text-bone/55">{product.description}</p>

            <div className="mt-7 rounded-2xl border border-white/10 bg-white/[0.025] p-5">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-display text-3xl font-bold tracking-tight text-bone">{formatPrice(product.price)}</p>
                  <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.16em] text-bone/35">
                    {product.price.amount === 0 ? 'Free download · no email required' : 'Indicative price · checkout offline'}
                  </p>
                </div>
              </div>

              <div className="mt-5">
                {product.free ? (
                  <DownloadButton product={product} unlocked />
                ) : unlocked ? (
                  <DownloadButton product={product} unlocked />
                ) : (
                  <button
                    onClick={() => setCheckoutOpen(true)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-ink transition-colors hover:bg-amber-300"
                  >
                    <Lock size={14} /> {config.paymentsEnabled ? 'Buy now' : 'Checkout opening soon'}
                  </button>
                )}
              </div>

              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-white/[0.07] pt-4">
                {[
                  { icon: Download, t: 'Instant download' },
                  { icon: FileText, t: 'Editable source files' },
                  { icon: ShieldCheck, t: product.free ? 'No email required' : 'Private signed links' },
                ].map(({ icon: Icon, t }) => (
                  <span key={t} className="flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.14em] text-bone/35">
                    <Icon size={11} className="text-amber-300/70" /> {t}
                  </span>
                ))}
              </div>
            </div>

            <ul className="mt-7 grid gap-2.5">
              {product.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2.5 text-[13px] leading-snug text-bone/65">
                  <Check size={15} className="mt-0.5 shrink-0 text-lime-300" /> {h}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        {/* CONTENTS */}
        <section className="mt-20 grid gap-10 border-t border-white/10 pt-14 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-amber-300/70">What is inside</p>
            <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-bone sm:text-3xl">Open it and start.</h2>
            <p className="mt-3 max-w-sm text-[13px] leading-relaxed text-bone/45">
              No locked modules or drip feed. Every file below is included in the download.
            </p>
          </div>
          <div className="divide-y divide-white/10 border-y border-white/10">
            {product.contents.map((c) => (
              <div key={c.label} className="flex items-start gap-3 py-4">
                <FileText size={16} className="mt-0.5 shrink-0 text-amber-300/70" />
                <div className="min-w-0">
                  <p className="font-mono text-[11px] font-semibold text-bone/85">{c.label}</p>
                  <p className="mt-0.5 text-[12px] text-bone/40">{c.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* TERMS */}
        <section className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { icon: ShieldCheck, t: 'Licence', d: 'Personal use and paid client work. Do not resell or redistribute the source files.' },
            {
              icon: Lock,
              t: 'Delivery',
              d: product.free
                ? 'Open the file directly. No email, account or payment is required to download this free resource.'
                : 'Paid downloads are unlocked per account and served as links that expire after 60 seconds.',
            },
            { icon: FileText, t: 'Product files', d: 'The listed files and formats are included in this download.' },
          ].map(({ icon: Icon, t, d }) => (
            <div key={t} className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
              <Icon size={16} className="text-amber-300/80" />
              <p className="mt-2.5 font-display text-sm font-bold text-bone">{t}</p>
              <p className="mt-1 text-[12px] leading-relaxed text-bone/40">{d}</p>
            </div>
          ))}
        </section>

        {/* RELATED */}
        <section className="mt-20">
          <div className="flex items-end justify-between">
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-bone">Pairs well with</h2>
            <Link to="/store" className="font-mono text-[9px] uppercase tracking-[0.18em] text-bone/40 hover:text-amber-300">View all</Link>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <ProductCard key={p.slug} product={p} compact />
            ))}
          </div>
        </section>
      </div>

      {/* CHECKOUT NOTICE */}
      <Modal open={checkoutOpen} onClose={() => setCheckoutOpen(false)} title="Checkout is not live yet">
        <div className="flex items-center gap-2">
          <Sparkles size={15} className="text-amber-300" />
          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-amber-300/80">Almost there</p>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-bone/55">
          <span className="font-semibold text-bone">{product.title}</span> is priced at{' '}
          <span className="font-semibold text-bone">{formatPrice(product.price)}</span> as an indicative launch price.
          Payment is not connected yet, so nothing can be charged and no order has been created.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-bone/55">
          Leave your email and you will be first to know when checkout opens — including the confirmed price and
          accepted currencies.
        </p>
        <div className="mt-5">
          <WaitlistForm source={`checkout:${product.slug}`} cta="Notify me" note="One email when this product goes on sale. Nothing else." />
        </div>
        <p className="mt-4 border-t border-white/10 pt-3 text-[11px] text-bone/30">
          Questions? <a className="text-amber-300/80 underline-offset-2 hover:underline" href={`mailto:${config.contactEmail}`}>{config.contactEmail}</a>
        </p>
      </Modal>

    </div>
  );
}
