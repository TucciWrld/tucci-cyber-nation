import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Library, Receipt, Sparkles } from 'lucide-react';
import { AuthPanel } from '../components/AuthPanel';
import { DownloadButton } from '../components/DownloadButton';
import { ProductCard } from '../components/ProductCard';
import { Eyebrow, StatusPill } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { listPurchases, type Purchase } from '../lib/api';
import { formatPrice } from '../data/products';
import { useCatalogue } from '../lib/catalogue';
import { isDemoMode } from '../lib/supabase';

export function Account() {
  const { account, demo } = useAuth();
  const products = useCatalogue();
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!account) {
      setPurchases([]);
      return;
    }
    setLoading(true);
    listPurchases()
      .then(setPurchases)
      .catch(() => setPurchases([]))
      .finally(() => setLoading(false));
  }, [account]);

  const owned = purchases.filter((p) => p.status === 'paid');
  const paidProducts = products.filter((p) => !p.free);
  const ownedProducts = paidProducts.filter((p) => owned.some((o) => o.productSlug === p.slug));

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[380px] bg-grid" />
      <div className="relative mx-auto max-w-5xl px-4 pb-24 pt-32 sm:px-6 lg:px-8 lg:pt-36">
        <Eyebrow>Your account</Eyebrow>
        <h1 className="mt-4 font-display text-4xl font-extrabold leading-[1] tracking-tight text-bone sm:text-5xl">
          The <span className="font-serif-ed font-normal italic text-amber-200">library.</span>
        </h1>
        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-bone/50">
          Your purchases in one place. Sign in with the email you use at checkout.
        </p>

        {demo && (
          <div className="mt-7 flex items-start gap-3 rounded-xl border border-cyan-400/20 bg-cyan-400/[0.04] p-4">
            <StatusPill tone="cyan">Preview</StatusPill>
            <p className="text-[12px] leading-relaxed text-bone/45">
              No Supabase project is configured. Accounts and purchases are not persisted to a server; paid files stay
              locked so the gating can be reviewed honestly. Free files are available below.
            </p>
          </div>
        )}

        <div className="mt-8">
          <AuthPanel />
        </div>

        {account && (
          <div className="mt-10">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-xl font-bold tracking-tight text-bone">
                <Library size={18} className="text-amber-300" /> Owned products
              </h2>
              <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-bone/30">{ownedProducts.length} unlocked</span>
            </div>

            {loading ? (
              <div className="mt-4 h-24 animate-pulse rounded-xl border border-white/10 bg-white/[0.02]" />
            ) : ownedProducts.length === 0 ? (
              <div className="mt-4 rounded-2xl border border-dashed border-white/12 bg-white/[0.015] p-7 text-center">
                <Receipt size={22} className="mx-auto text-bone/25" />
                <p className="mt-3 text-sm font-semibold text-bone/70">No purchases yet</p>
                <p className="mx-auto mt-1 max-w-sm text-[12px] leading-relaxed text-bone/40">
                  {demo
                    ? 'Checkout is not connected in preview mode, so paid products cannot be unlocked here. The free checklist and the store preview are fully usable.'
                    : 'When checkout goes live, your purchases will appear here with a download button.'}
                </p>
                <Link to="/store" className="mt-4 inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.18em] text-amber-300 hover:text-amber-200">
                  Browse the store <ArrowRight size={12} />
                </Link>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {ownedProducts.map((p) => (
                  <div key={p.slug} className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/[0.025] p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4">
                      <img src={p.cover} alt="" className="h-16 w-20 rounded-lg object-cover" />
                      <div>
                        <p className="font-display text-sm font-bold text-bone">{p.title}</p>
                        <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-bone/35">{p.fileLabel}</p>
                        <p className="mt-1 font-mono text-[9px] text-bone/25">Paid {formatPrice(p.price)}</p>
                      </div>
                    </div>
                    <div className="sm:w-56">
                      <DownloadButton product={p} unlocked />
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-10">
              <h2 className="flex items-center gap-2 font-display text-xl font-bold tracking-tight text-bone">
                <Sparkles size={17} className="text-cyan-300" /> Free downloads
              </h2>
              <div className="mt-4">
                {products
                  .filter((p) => p.free)
                  .map((p) => (
                    <div key={p.slug} className="flex flex-col gap-4 rounded-2xl border border-cyan-400/20 bg-cyan-400/[0.03] p-5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-4">
                        <img src={p.cover} alt="" className="h-16 w-20 rounded-lg object-cover" />
                        <div>
                          <p className="font-display text-sm font-bold text-bone">{p.title}</p>
                          <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-bone/35">{p.fileLabel}</p>
                        </div>
                      </div>
                      <div className="sm:w-56">
                        <DownloadButton product={p} unlocked />
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        <div className="mt-16 border-t border-white/10 pt-8">
          <h2 className="font-display text-lg font-bold tracking-tight text-bone">Not sure what to start with?</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {products.slice(0, 3).map((p) => (
              <ProductCard key={p.slug} product={p} compact />
            ))}
          </div>
          <p className="mt-6 font-mono text-[9px] uppercase tracking-[0.16em] text-bone/25">
            {isDemoMode ? 'Preview build · no data leaves this device' : 'Sessions secured by Supabase'}
          </p>
        </div>
      </div>
    </div>
  );
}
