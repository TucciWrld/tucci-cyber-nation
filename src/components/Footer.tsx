import { Link } from 'react-router-dom';
import { useCatalogue } from '../lib/catalogue';
import { config } from '../lib/config';

export function Footer() {
  const products = useCatalogue();
  return (
    <footer className="relative border-t border-white/10 bg-ink-soft">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.2fr_1fr_1fr]">
          <div>
            <p className="font-display text-lg font-extrabold tracking-tight text-bone">
              TUCCI <span className="text-amber-300">CYBER</span> NATION
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-bone/45">
              Digital goods for people who would rather build their own thing than wait for permission.
            </p>
            <p className="mt-6 font-mono text-[9px] uppercase tracking-[0.22em] text-bone/30">
              Independent · Kampala, UG · Built with intent
            </p>
          </div>

          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-bone/35">Store</p>
            <ul className="mt-4 space-y-2.5">
              <li>
                <Link to="/store" className="text-sm text-bone/60 transition-colors hover:text-amber-300">
                  All products
                </Link>
              </li>
              {products.map((p) => (
                <li key={p.slug}>
                  <Link to={`/product/${p.slug}`} className="text-sm text-bone/60 transition-colors hover:text-amber-300">
                    {p.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-bone/35">Account</p>
            <ul className="mt-4 space-y-2.5">
              <li>
                <Link to="/account" className="text-sm text-bone/60 transition-colors hover:text-amber-300">
                  Sign in / library
                </Link>
              </li>
              <li>
                <Link to="/store#faq" className="text-sm text-bone/60 transition-colors hover:text-amber-300">
                  Licensing & refunds
                </Link>
              </li>
              <li>
                <a href={`mailto:${config.contactEmail}`} className="text-sm text-bone/60 transition-colors hover:text-amber-300">
                  Support
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-bone/25">
            © 2026 Tucci Cyber Nation. All rights reserved.
          </p>
          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-bone/25">
            Prices shown are indicative until checkout launches.
          </p>
        </div>
      </div>
    </footer>
  );
}
