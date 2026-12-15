import { useEffect, useSyncExternalStore } from 'react';
import { products as localProducts, type Currency, type Product } from '../data/products';
import { isDemoMode, supabase } from './supabase';

/**
 * Live catalogue.
 *
 * The Supabase `tcn_products` table is the source of truth for commerce fields
 * (title, copy, price, free flag, publish state, file and cover keys) when a
 * project is configured. Local editorial fields that the admin form does not
 * manage — accent colour, highlights, contents, file label, featured flag —
 * are merged in from `src/data/products.ts` by slug, so the store keeps its
 * design while admin edits take effect immediately.
 *
 * With no Supabase project (preview mode) or if the request fails, the local
 * catalogue is used and the store still works.
 */

type ProductRow = {
  id: string;
  slug: string;
  title: string;
  tagline: string | null;
  description: string | null;
  price_amount: number;
  currency: string;
  is_free: boolean;
  status: string;
  file_path: string;
  cover_path: string | null;
  created_at?: string | null;
  metadata?: Record<string, unknown> | null;
};

const PROJECT_URL = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/+$/, '');
const COVER_BUCKET = 'tcn-covers';
const ACCENTS: Product['accent'][] = ['amber', 'cyan', 'lime'];
const localBySlug = new Map(localProducts.map((p) => [p.slug, p]));

function coverUrl(row: ProductRow, local: Product | undefined): string {
  const key = row.cover_path?.trim();
  if (!key) return local?.cover ?? './media/cover-launch-kit.png';
  if (/^https?:\/\//i.test(key) || key.startsWith('./') || key.startsWith('/')) return key;
  if (!PROJECT_URL) return local?.cover ?? './media/cover-launch-kit.png';
  return `${PROJECT_URL}/storage/v1/object/public/${COVER_BUCKET}/${key.replace(/^\/+/, '')}`;
}

function metaString(meta: Record<string, unknown> | null | undefined, key: string): string | undefined {
  const value = meta?.[key];
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function fileLabelFor(filePath: string): string {
  const ext = filePath.split('.').pop()?.toUpperCase();
  return ext ? `${ext} · digital download` : 'Digital download';
}

function mergeRow(row: ProductRow, index: number): Product {
  const local = localBySlug.get(row.slug);
  const amount = Number.isFinite(row.price_amount) ? row.price_amount : 0;
  const currency: Currency = row.currency === 'USD' ? 'USD' : 'UGX';
  const free = row.is_free || amount === 0;
  const published = row.status === 'published';

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    tagline: row.tagline ?? local?.tagline ?? '',
    description: row.description ?? local?.description ?? '',
    price: { amount, currency },
    kind: local?.kind ?? 'kit',
    badge: local?.badge,
    cover: coverUrl(row, local),
    accent: local?.accent ?? ACCENTS[index % ACCENTS.length],
    // Only local freebies have a bundled public path. Paid files always go
    // through the signed-URL function.
    filePath: free ? local?.filePath : undefined,
    storageKey: row.file_path,
    fileLabel: local?.fileLabel ?? metaString(row.metadata, 'fileLabel') ?? fileLabelFor(row.file_path),
    fileSize: local?.fileSize ?? metaString(row.metadata, 'fileSize') ?? 'Digital file',
    updated: metaString(row.metadata, 'updated') ?? local?.updated ?? (row.created_at ? row.created_at.slice(0, 10) : ''),
    featured: local?.featured ?? false,
    free,
    status: published ? 'available' : 'draft',
    highlights: local?.highlights ?? [],
    contents: local?.contents ?? [],
  };
}

let snapshot: Product[] = isDemoMode ? localProducts : [];
let active = false;
let loading = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function setSnapshot(next: Product[]) {
  snapshot = next;
  emit();
}

/** Reload the published catalogue. Safe to call often; concurrent calls share one request. */
export async function refreshCatalogue(force = false): Promise<void> {
  if (isDemoMode || !supabase) {
    active = true;
    setSnapshot(localProducts);
    return;
  }
  if (loading || (active && !force)) return;
  loading = true;
  try {
    const { data, error } = await supabase
      .from('tcn_products')
      .select('id, slug, title, tagline, description, price_amount, currency, is_free, status, file_path, cover_path, created_at, metadata')
      .eq('status', 'published')
      .order('created_at', { ascending: true });

    if (error) throw error;
    const rows = (data ?? []) as ProductRow[];
    // Supabase is the source of truth once configured: show exactly what is
    // published there (even if that is nothing) instead of mock products.
    setSnapshot(rows.map(mergeRow));
    active = true;
  } catch {
    // Offline or schema not applied yet: show no products rather than mocks.
    setSnapshot([]);
    active = true;
  } finally {
    loading = false;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useCatalogue(): Product[] {
  useEffect(() => {
    void refreshCatalogue();
  }, []);
  return useSyncExternalStore(subscribe, () => snapshot, () => snapshot);
}

export function findProduct(catalogue: Product[], slug: string): Product | undefined {
  return catalogue.find((product) => product.slug === slug);
}
