import { useEffect } from 'react';
import { HashRouter, Route, Routes, useLocation, Link } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Nav } from './components/Nav';
import { Footer } from './components/Footer';
import { Home } from './pages/Home';
import { Store } from './pages/Store';
import { ProductPage } from './pages/ProductPage';
import { Account } from './pages/Account';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const id = hash.replace('#', '');
      const t = window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 60);
      return () => window.clearTimeout(t);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname, hash]);
  return null;
}

function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 pb-24 pt-40 text-center">
      <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-amber-300/70">404 / off the grid</p>
      <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight text-bone sm:text-5xl">Nothing built here yet.</h1>
      <p className="mt-3 text-sm text-bone/50">The page you followed does not exist. The store does.</p>
      <Link to="/store" className="mt-8 inline-flex h-11 items-center rounded-xl bg-bone px-5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-ink">
        Go to the store
      </Link>
    </div>
  );
}

function Shell() {
  const { pathname } = useLocation();
  const isHome = pathname === '/';

  return (
    <div className="flex min-h-screen flex-col bg-ink">
      {!isHome && <Nav />}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/store" element={<Store />} />
          <Route path="/product/:slug" element={<ProductPage />} />
          <Route path="/account" element={<Account />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {!isHome && <Footer />}
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <AuthProvider>
        <ScrollToTop />
        <Shell />
      </AuthProvider>
    </HashRouter>
  );
}
