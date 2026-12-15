# Tucci Cyber Nation — digital storefront

A polished, self-contained digital-goods storefront: public catalogue, landing page, email capture, Supabase magic-link accounts, purchase-gated private downloads, and a ready-to-deploy database schema.

**Status:** Supabase-backed catalogue and a separate admin APK are prepared locally. Checkout remains disabled until a payment provider is selected and verified. Preview mode makes no external calls.

---

## Quick start

```bash
cd tucci-cyber-nation
npm install
cp .env.example .env.local  # optional: leave empty to run in preview mode
npm run dev               # http://localhost:5174
npm run build             # static output in dist/
npm run preview           # serve the production build
```

With no Supabase variables the app runs in **preview mode**:

- The catalogue and free checklist work.
- The free checklist is intentionally public; joining the mailing list is optional.
- Sign-in creates a device-only session so the account UI can be reviewed.
- Paid files stay locked (no fake entitlements), and their source archives stay outside the public build.

---

## What is in the box

| Area | Path | Notes |
| --- | --- | --- |
| Landing page | `src/pages/Home.tsx` | Hero, featured product, catalogue, beliefs, waitlist, FAQ |
| Store | `src/pages/Store.tsx` | Filters, pricing disclaimer |
| Product page | `src/pages/ProductPage.tsx` | Details, checkout-soon modal, gated download |
| Account / library | `src/pages/Account.tsx` | Magic-link sign-in, owned products, free downloads |
| Catalogue data | `src/data/products.ts` | Local editorial fallback (accent, highlights, contents) |
| Live catalogue | `src/lib/catalogue.ts` | Reads `tcn_products` and merges it over the local design data |
| API layer | `src/lib/api.ts` | Auth, waitlist, purchases, signed-URL requests |
| Launch switches | `src/lib/config.ts` | `paymentsEnabled`, contact email, disclaimer |
| Database | `supabase/schema.sql` | `tcn_`-prefixed tables, RLS, storage buckets + policies, seed catalogue |
| Admin app | `../tucci-cyber-nation-admin/` | Separate plain-Java APK for catalogue and list management |
| Download function | `supabase/functions/download-url/index.ts` | Purchase check + 60-second signed URL |
| Free download | `public/downloads/independent-starter-checklist.html` | Intentionally public; no email required |
| Paid source files | `private-product-files/` | Local-only source archives; excluded from Git and the site build |
| Cover art | `public/media/` | Locally rendered brand covers (PNG + SVG) |
| Launch copy | `docs/launch-copy.md` | Email, social and DM drafts |

### Products included

1. **Creator Launch Kit** — guide, 14-day CSV calendar, positioning worksheet, 7 message templates, checklists, printable HTML.
2. **Release Rollout Planner** — 12-week CSV rollout, metadata checklist, pitch scripts, review worksheet.
3. **Cyber Landing Pack** — three dependency-free HTML landing pages (product drop, music release, portfolio).
4. **Independent Starter Checklist** — free printable HTML lead magnet.

All prices are **placeholders** in UGX and have not been market-tested. Edit `src/data/products.ts` and the seed block in `supabase/schema.sql` together.

### How the live catalogue works

When `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` are set, the storefront
reads published rows from `tcn_products` and merges them over the local catalogue:

- **From the database:** title, tagline, description, price, currency, free flag,
  publish state, `file_path` and `cover_path`.
- **Kept locally by slug:** accent colour, badges, highlights, contents, file label,
  file size and the featured choice — the editorial fields the admin form does not edit.
- **New products created in the admin app** appear with sensible defaults for those
  editorial fields (empty highlights/contents, derived file label).
- **Covers:** `cover_path` may be a key in the public `tcn-covers` bucket, an absolute
  URL, or a site-relative path such as `./media/cover-launch-kit.png`.

Only `status = 'published'` rows are shown. In preview mode, or if the request fails,
the bundled local catalogue is used so the store never breaks. Refresh after an admin
edit by reloading the page.


---

## Supabase setup

The store is built to share one Supabase project with other apps. Every table,
function, trigger and policy in `supabase/schema.sql` is prefixed `tcn_`
(`tcn_profiles`, `tcn_products`, `tcn_purchases`, `tcn_waitlist`,
`tcn_download_events`, `tcn_is_admin()`, `tcn_handle_new_user()`), and the
storage buckets are `tcn-products` (private) and `tcn-covers` (public read). Nothing
is dropped or renamed, so an existing `profiles` / `products` / `purchases` table from
another app is untouched.

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor**, paste `supabase/schema.sql`, run it. It is re-runnable:
   tables use `if not exists`, policies/triggers are dropped and recreated, and
   seed rows use `on conflict (slug) do nothing`.
3. Storage is created by the same script: a private `tcn-products` bucket and a
   public-read `tcn-covers` bucket. Admins may upload to both; the storefront may
   only read covers, and the Edge Function signs product files with the secret key.
   Re-running the script is safe.
4. Upload the three paid archives from `private-product-files/` and the free checklist from `public/downloads/` using the object keys in the seed data, e.g.
   - `creator-launch-kit/creator-launch-kit.zip`
   - `release-rollout-planner/release-rollout-planner.zip`
   - `cyber-landing-pack/cyber-landing-pack.zip`
   - `independent-starter-checklist/independent-starter-checklist.html`

   You can upload them from the Supabase Dashboard or from the admin APK once your
   account is an admin. Covers can go to `tcn-covers` under `<slug>/<file>` and be
   referenced in `cover_path`.
5. Copy **Project URL** and the **publishable (anon) key** into `.env.local`:

   ```env
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=eyJ...
   VITE_CONTACT_EMAIL=hello@yourdomain.com
   ```

6. Auth → URL Configuration: set **Site URL** to the deployed origin and add
   `https://your-site/#/account` (and `http://localhost:5174/#/account` for local work) to **Redirect URLs**.
7. Deploy the function:

   ```bash
   npm i -g supabase
   supabase login
   supabase link --project-ref YOUR_PROJECT_REF
   supabase functions deploy download-url
   ```

   The function reads `SUPABASE_URL` plus the injected key variables:
   `SUPABASE_SECRET_KEYS` / `SUPABASE_PUBLISHABLE_KEYS` on newer projects (named key maps,
   `default` entry preferred), falling back to the legacy
   `SUPABASE_SERVICE_ROLE_KEY` / `SUPABASE_ANON_KEY`. Do not set keys by hand
   unless you must; **never** put the secret key in `.env`, the frontend or a
   commit.

8. Sign up once through the site, then promote yourself:

   ```sql
   update public.tcn_profiles set role = 'admin' where email = 'you@example.com';
   ```

### JWKS URL

Supabase shows a JWKS URL under **Auth → JWT Keys**. It is the public key set
used by servers to verify access tokens (for example the Edge Function or a
custom backend). `@supabase/supabase-js` in the browser does **not** need it and
it is not a build variable: the client authenticates with the project URL and
publishable key. There is nothing to add to `.env` or to the GitHub build.

### How download gating works

```
Browser → supabase.functions.invoke('download-url', { slug })
        → function verifies JWT with the publishable key
        → function checks tcn_purchases (user_id + product_id + status='paid')
        → secret key creates a 60-second signed URL for the private object
        → browser opens the URL
```

No product bucket is public. No file path is guessable from the client. The secret key exists only inside the function runtime. Covers are the only intentionally public objects.

---

## Admin APK

The admin console is a separate Android app, outside this Vite project:

```
../tucci-cyber-nation-admin/
  AndroidManifest.xml
  app.properties
  java/com/buddyapps/tcnadmin/{MainActivity,Api,Ui,Config}.java
  build/app.apk
```

Plain Java with `HttpURLConnection` and `org.json`; no Gradle, AndroidX or Kotlin.
Build it on the phone with the android-app skill:

```bash
bash ~/.buddy/work/.claude/skills/android-app/build-apk.sh ~/.buddy/work/tucci-cyber-nation-admin
```

What it does:

- Email + password sign-in against Supabase Auth. Tokens stay in memory only;
  nothing is written to disk and there is no refresh token store.
- After sign-in it reads `tcn_profiles.role`; a non-admin account is signed out
  immediately. RLS remains the real protection.
- Product list with client-side search; create and edit every field in
  `tcn_products` (slug, title, tagline, description, UGX/USD price, free flag,
  status, `file_path`, `cover_path`).
- Optional file upload from Android's document picker to the private
  `tcn-products` bucket and to the public `tcn-covers` bucket.
- Read-only waitlist, purchases and download-event lists.
- Sign out clears the in-memory token.

**Keys:** the publishable key is a client key and may be embedded in
`Config.java` (or entered once on the login screen, stored in app preferences).
The **secret/service key must never be put in the APK**. Build-time changes to
the embedded key are made in `Config.java`; re-run the build script after editing.

SQL prerequisites: run `supabase/schema.sql` (tables, RLS, both storage buckets
and their policies) and promote the account you will sign in with:

```sql
update public.tcn_profiles set role = 'admin' where email = 'you@example.com';
```

Without that role the app refuses the session even though the password is correct.

---

## Payments (deferred — intentionally not implemented)

Checkout is disabled (`config.paymentsEnabled = false`). The product page shows an honest “Checkout opening soon” notice and captures interest instead of pretending to sell.

The schema is ready for a provider webhook:

- `tcn_purchases.status`: `pending → paid` (or `failed` / `refunded`)
- `tcn_purchases.provider` + non-empty `provider_ref` (unique together; schema rejects missing provider references for paid rows)
- `tcn_purchases.user_id` links the buyer’s account; `email` supports matching before sign-in
- Only the secret key can write purchases (no client insert/update policy)

When a provider is chosen, the missing pieces are:

1. A `create-checkout` function that creates a pending purchase and a provider checkout session.
2. A `payment-webhook` function that verifies the provider signature, then sets `status='paid'`, `paid_at`, and links `user_id` by email.
3. Confirmation email (Supabase Auth hook or provider receipt).
4. Provider credentials stored as function secrets (`supabase secrets set ...`).

**Provider decision is a blocker, not a code problem.** For Uganda, shortlist Flutterwave, Paystack, MTN MoMo / Airtel Money, or Stripe if the entity and payout country allow it. Fees, settlement currency and KYC requirements should decide it. Nothing is integrated until the owner provides an account and keys.

### Admin panel

The [TCN Admin APK](../tucci-cyber-nation-admin/build/app.apk) can create and edit `tcn_products`, upload product files and covers, and read the waitlist, purchases, and download events. Changes to published product fields appear on the website after reloading. Run the schema and promote an admin account first; details are in the Admin APK section above.

---

## Editing the store

- **Prices and product copy:** edit published products in the TCN Admin APK; those fields are read from `tcn_products`. Local editorial fields such as highlights and contents remain in `src/data/products.ts`.
- **Static page copy:** pages under `src/pages/`.
- **Brand colours and type:** `src/index.css` (`@theme` tokens).
- **Covers:** replace PNGs in `public/media/` (4:3, 1200×900) or edit the SVGs.
- **Contact email:** `VITE_CONTACT_EMAIL` in `.env.local` or GitHub Actions Variables.
- **Free checklist:** `public/downloads/independent-starter-checklist.html` (open access; mailing-list signup is optional).

The local catalogue is a preview fallback and supplies editorial layout details. With Supabase configured, published commerce fields come from `tcn_products`.

---

## GitHub Pages deployment

The build is a static SPA using `HashRouter`, so it works on any static host without rewrite rules. `vite.config.ts` uses `base: './'`, so it also works from a subfolder or GitHub Pages. `.github/workflows/deploy.yml` builds `dist/` and publishes it to GitHub Pages after every push to `main`.

The workflow reads the three public settings from **repository variables**, not from committed files. Add them once under **Settings → Secrets and variables → Actions → Variables → New repository variable**:

| Variable | Value |
| --- | --- |
| `VITE_SUPABASE_URL` | `https://YOUR_PROJECT_REF.supabase.co` |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | the project's publishable / anon key |
| `VITE_CONTACT_EMAIL` | the real support address |

All three are browser-visible by design; the secret key is never a variable and must not be added. If the variables are missing the build still succeeds and deploys in preview mode (catalogue and free checklist only). Repository variables are read as `${{ vars.* }}`; environment secrets would only be needed for values that must stay hidden, and none of these are. Changing a variable requires re-running the workflow.

```bash
npm run build
# upload dist/ to Netlify, Vercel, Cloudflare Pages, cPanel, or GitHub Pages
```

After the repository is created, select **Settings → Pages → GitHub Actions** if Pages is not already configured. The default URL will be `https://TucciWrld.github.io/tucci-cyber-nation/`. If the site is deployed to a subpath, keep `base: './'` and relative asset paths. Set the Supabase Site URL and redirect URL to the final domain only after Supabase is configured.

No deploy, push, DNS change or signup has been performed. Creating the repository and its variables is an owner step; the workflow only runs once the code is pushed.

---

## Marketing assets

`docs/launch-copy.md` contains:

- Launch announcement email and a pre-launch note
- Three social posts (problem, build, invite)
- DM templates for the first ten people
- Product one-liners and meta descriptions
- A short “what to do on launch day” checklist

Email capture writes to `public.tcn_waitlist` (insert-only RLS). Export it from the Supabase table editor or connect it to a mailing provider later. Consent text is stored with each row.

---

## Security notes

- Only the publishable/anon key is shipped to the browser.
- The `tcn-products` bucket is private; downloads are signed for 60 seconds. `tcn-covers` is public-read, and only admins can write to either bucket.
- Purchases are read-only for users and writable only by the function's secret key.
- Waitlist is insert-only for the public; reading requires admin.
- Every database object is `tcn_`-prefixed so this store can share a Supabase project with other apps without colliding with their tables or policies.
- No secrets are committed. `.env` is git-ignored; `.env.example` contains placeholders only.
- The Edge Function reads keys from `SUPABASE_SECRET_KEYS` / `SUPABASE_PUBLISHABLE_KEYS` (or legacy `SUPABASE_*` variables) and never logs them.
- Free downloads are intentionally open; mailing-list signup is separate and optional.
- Paid product source archives live under `private-product-files/`, which is ignored by Git and never copied to the static build. Upload them to the private Supabase bucket; never move paid archives into `public/`.
- Add Turnstile or another effective rate limit to the public waitlist before marketing the live site. The current insert-only RLS prevents reading or editing the list but does not stop automated spam submissions.

## Assumptions made

- **Audience:** independent creators, musicians and small studios; English (Ugandan context).
- **Currency:** UGX as the display currency. Final currency set is configurable.
- **Payments:** not connected until provider/account/keys are supplied; no provider is presumed.
- **Pricing:** round, indicative launch prices; not validated against the market.
- **Legal:** licence permits personal and paid client work, no resale. This is a reasonable default, not legal advice.
- **Email:** Supabase magic links instead of passwords; no custom SMTP configured yet. Before collecting live addresses, add a privacy notice, opt-out/deletion path, and anti-spam rate limit.
- **Hosting:** static SPA, provider not chosen.
- **Brand:** “Tucci Cyber Nation” visual language is derived from the existing Tucci Wrld site (obsidian, amber, cyan, Syne/Space Grotesk) but this project is fully separate; no existing site was modified.

## Remaining prerequisites (owner)

1. Supabase project, URL + publishable key, and running `schema.sql` (all objects `tcn_`-prefixed, safe to re-run in a shared project).
2. Private `tcn-products` and public `tcn-covers` buckets (the schema creates them) with the four files uploaded under the seeded keys.
3. Auth Site URL / redirect URLs set to the live domain.
4. GitHub repository variables `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_CONTACT_EMAIL` before the Pages workflow runs.
5. Admin account promoted to `role = 'admin'` and the APK built with the publishable key (or key entered once on the login screen).
6. A payment provider account and keys; then build the two functions above and flip `paymentsEnabled`.
7. Final prices, currency set and tax/refund policy.
8. Domain and hosting account for deployment.
9. Replace `hello@tuccicybernation.example` with a real support address.
10. Optional: custom SMTP for reliable magic-link delivery.
11. Before marketing: add server-side waitlist rate limiting, a privacy notice, and an opt-out/deletion path.

---

© 2026 Tucci Cyber Nation. Product files are original work created for this project.
