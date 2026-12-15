import { supabase, isDemoMode } from './supabase';
import { products, type Product } from '../data/products';

export type Account = {
  id: string;
  email: string;
};

export type Purchase = {
  id: string;
  productId: string;
  productSlug: string;
  status: 'pending' | 'paid' | 'refunded';
  createdAt: string;
};

const DEMO_EMAIL_KEY = 'tcn.demo.email';
const DEMO_WAITLIST_KEY = 'tcn.demo.waitlist';

function demoEmail(): string | null {
  try {
    return localStorage.getItem(DEMO_EMAIL_KEY);
  } catch {
    return null;
  }
}

/** Current signed-in account, or null. Preview mode uses a local email only. */
export async function getAccount(): Promise<Account | null> {
  if (isDemoMode) {
    const email = demoEmail();
    return email ? { id: 'demo-user', email } : null;
  }
  const { data, error } = await supabase!.auth.getUser();
  if (error || !data.user?.email) return null;
  return { id: data.user.id, email: data.user.email };
}

export async function sendMagicLink(email: string): Promise<void> {
  if (isDemoMode) {
    localStorage.setItem(DEMO_EMAIL_KEY, email);
    return;
  }
  const redirectTo = `${window.location.origin}${window.location.pathname}`;
  const { error } = await supabase!.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: redirectTo },
  });
  if (error) throw error;
}

export async function signOut(): Promise<void> {
  if (isDemoMode) {
    localStorage.removeItem(DEMO_EMAIL_KEY);
    return;
  }
  await supabase!.auth.signOut();
}

/** Email capture. Public insert is allowed by RLS; duplicates are ignored. */
export async function joinWaitlist(email: string, source: string, consent: boolean): Promise<{ already: boolean }> {
  if (!consent) throw new Error('Consent is required.');
  if (isDemoMode) {
    const existing = JSON.parse(localStorage.getItem(DEMO_WAITLIST_KEY) || '[]') as string[];
    const already = existing.includes(email.toLowerCase());
    localStorage.setItem(DEMO_WAITLIST_KEY, JSON.stringify([...new Set([...existing, email.toLowerCase()])]));
    return { already };
  }
  const { error } = await supabase!
    .from('tcn_waitlist')
    .insert({ email: email.toLowerCase(), source, consent });
  // 23505 = unique violation: treat as already subscribed, not an error.
  if (error && error.code !== '23505') throw error;
  return { already: error?.code === '23505' };
}

/**
 * Purchases for the signed-in account. In preview mode returns an empty list:
 * no fake "paid" entitlements are invented.
 */
export async function listPurchases(): Promise<Purchase[]> {
  if (isDemoMode) return [];
  const account = await getAccount();
  if (!account) return [];
  const { data, error } = await supabase!
    .from('tcn_purchases')
    .select('id, product_id, status, created_at, tcn_products(slug)')
    .eq('user_id', account.id)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).map((row: any) => ({
    id: row.id,
    productId: row.product_id,
    productSlug: row.tcn_products?.slug ?? '',
    status: row.status,
    createdAt: row.created_at,
  }));
}

/**
 * Ask the download Edge Function for a short-lived signed URL.
 * Preview mode returns the catalogue's local demo file instead.
 * Free products with a bundled public file are served directly (the checklist
 * is intentionally open); the Edge Function is used for paid/private files.
 */
export async function requestDownload(product: Product): Promise<string> {
  if (product.free && product.filePath) return product.filePath;
  if (isDemoMode) {
    if (!product.filePath) throw new Error('Paid downloads are not available in preview mode.');
    return product.filePath;
  }
  const { data, error } = await supabase!.functions.invoke('download-url', {
    body: { slug: product.slug },
  });
  if (error) throw new Error(error.message || 'Could not create a download link.');
  if (!data?.url) throw new Error(data?.error || 'Download is not available for this account.');
  return data.url as string;
}

export function hasAccess(product: Product, purchases: Purchase[]): boolean {
  if (product.free) return true;
  if (isDemoMode) return false;
  return purchases.some((p) => p.productSlug === product.slug && p.status === 'paid');
}

export const catalog = products;
