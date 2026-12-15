// Supabase Edge Function: download-url
// Verifies the caller's purchase, then returns a short-lived signed URL.
// Deploy with: supabase functions deploy download-url
//
// Keys are read from the environment that Supabase injects:
//   SUPABASE_URL, SUPABASE_PUBLISHABLE_KEYS, SUPABASE_SECRET_KEYS
// Older projects inject SUPABASE_ANON_KEY / SUPABASE_SERVICE_ROLE_KEY instead,
// so both shapes are supported. No key is ever hard-coded here.
// The secret key must never reach the browser.

import { createClient } from 'npm:@supabase/supabase-js@2';

const BUCKET = 'tcn-products';
const EXPIRES_IN = 60;

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

/**
 * Newer Supabase projects inject named key maps, e.g.
 *   SUPABASE_PUBLISHABLE_KEYS={"default":"<publishable-key>"}
 *   SUPABASE_SECRET_KEYS={"default":"<secret-key>"}
 * Older projects inject a single plain value. Read the `default` entry when
 * present, otherwise the first usable value, otherwise the legacy variable.
 * Parsing happens in memory only; values are never logged.
 */
function readKey(mapValue: string | undefined, legacyValue: string | undefined): string | undefined {
  if (mapValue) {
    const raw = mapValue.trim();
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as Record<string, unknown>;
        if (parsed && typeof parsed === 'object') {
          const preferred = parsed.default;
          if (typeof preferred === 'string' && preferred.trim()) return preferred.trim();
          const first = Object.values(parsed).find(
            (value): value is string => typeof value === 'string' && value.trim().length > 0,
          );
          if (first) return first.trim();
        }
      } catch {
        // Not JSON: some setups inject the key value directly.
        return raw;
      }
    }
  }
  return legacyValue?.trim() || undefined;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const url = Deno.env.get('SUPABASE_URL')?.trim();
  const publishableKey = readKey(
    Deno.env.get('SUPABASE_PUBLISHABLE_KEYS'),
    Deno.env.get('SUPABASE_ANON_KEY'),
  );
  const secretKey = readKey(
    Deno.env.get('SUPABASE_SECRET_KEYS'),
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
  );
  if (!url || !publishableKey || !secretKey) {
    return json({ error: 'Function is not configured.' }, 500);
  }

  let slug: string;
  try {
    const body = await req.json();
    slug = String(body?.slug ?? '');
  } catch {
    return json({ error: 'Invalid JSON body.' }, 400);
  }
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) return json({ error: 'Invalid product.' }, 400);

  const admin = createClient(url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: product, error: productError } = await admin
    .from('tcn_products')
    .select('id, slug, title, file_path, is_free, status')
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle();

  if (productError) return json({ error: 'Could not load product.' }, 500);
  if (!product) return json({ error: 'Product not found.' }, 404);

  let userId: string | null = null;

  if (!product.is_free) {
    const authHeader = req.headers.get('Authorization') ?? '';
    if (!authHeader.startsWith('Bearer ')) return json({ error: 'Sign in to download this product.' }, 401);

    const userClient = createClient(url, publishableKey, {
      global: { headers: { Authorization: authHeader } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: userData, error: userError } = await userClient.auth.getUser();
    if (userError || !userData.user) return json({ error: 'Sign in to download this product.' }, 401);
    userId = userData.user.id;

    const { data: purchase, error: purchaseError } = await admin
      .from('tcn_purchases')
      .select('id, status')
      .eq('user_id', userId)
      .eq('product_id', product.id)
      .eq('status', 'paid')
      .limit(1)
      .maybeSingle();

    if (purchaseError) return json({ error: 'Could not verify purchase.' }, 500);
    if (!purchase) return json({ error: 'No paid purchase found for this account.' }, 403);
  }

  const { data: signed, error: signError } = await admin.storage
    .from(BUCKET)
    .createSignedUrl(product.file_path, EXPIRES_IN);

  if (signError || !signed?.signedUrl) {
    return json({ error: 'File is not available right now.' }, 404);
  }

  // Best-effort audit trail; never block the download on it.
  await admin.from('tcn_download_events').insert({ user_id: userId, product_id: product.id }).then(
    () => {},
    () => {},
  );

  return json({
    url: signed.signedUrl,
    expiresIn: EXPIRES_IN,
    product: { slug: product.slug, title: product.title },
  });
});
