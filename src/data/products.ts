export type Currency = 'UGX' | 'USD';

export type Price = {
  amount: number;
  currency: Currency;
};

export type Product = {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  price: Price;
  kind: 'kit' | 'planner' | 'templates' | 'freebie';
  badge?: string;
  cover: string;
  accent: 'amber' | 'cyan' | 'lime';
  /** Public local path for the openly available freebie; omit for paid goods. */
  filePath?: string;
  /** Private Supabase Storage object key. Never a public URL. */
  storageKey: string;
  fileLabel: string;
  fileSize: string;
  updated: string;
  featured?: boolean;
  free?: boolean;
  status: 'available' | 'draft';
  highlights: string[];
  contents: { label: string; detail: string }[];
};

/**
 * PLACEHOLDER PRICING — edit here before launch.
 * Amounts are indicative only and are deliberately round numbers.
 * The store does not charge anyone yet: checkout is disabled until a payment
 * provider and webhook are connected (see README > Payments).
 */
export const PRICING_NOTE =
  'Indicative launch pricing — final prices and currency are set by Tucci Cyber Nation before checkout goes live.';

export const products: Product[] = [
  {
    id: 'creator-launch-kit',
    slug: 'creator-launch-kit',
    title: 'Creator Launch Kit',
    tagline: 'Everything you need to take one idea from notebook to public launch.',
    description:
      'A working launch system for independent creators. It walks you through positioning, a 14-day launch calendar, the assets to prepare, and the exact messages to send — without a marketing degree or a big budget.',
    price: { amount: 45000, currency: 'UGX' },
    kind: 'kit',
    badge: 'Flagship',
    cover: './media/cover-launch-kit.png',
    accent: 'amber',
    storageKey: 'creator-launch-kit/creator-launch-kit.zip',
    fileLabel: 'ZIP · guide, templates & checklists',
    fileSize: '~16 KB',
    updated: '2026-12-12',
    featured: true,
    status: 'available',
    highlights: [
      '8-part practical guide (Markdown + printable HTML)',
      '14-day launch calendar you can copy into any planner',
      'Positioning worksheet and one-line pitch builder',
      '7 ready-to-edit message templates',
      'Pre-launch and launch-day checklists',
    ],
    contents: [
      { label: 'START-HERE.md', detail: 'A 30-minute path through the kit' },
      { label: 'Guide', detail: 'Positioning, audience, offer, launch, follow-up' },
      { label: 'Calendar', detail: '14-day launch plan as CSV' },
      { label: 'Templates', detail: 'Announcement, DM, email, follow-up, thank-you' },
      { label: 'Checklists', detail: 'Two weeks out and launch day' },
      { label: 'License', detail: 'Personal + client use, no resale' },
    ],
  },
  {
    id: 'release-rollout-planner',
    slug: 'release-rollout-planner',
    title: 'Release Rollout Planner',
    tagline: 'A calm, week-by-week plan for releasing music without guessing.',
    description:
      'Built for independent musicians and small labels. A 12-week rollout calendar, metadata and asset checklist, playlist pitch drafts, and a simple post-release review so every release teaches you something.',
    price: { amount: 30000, currency: 'UGX' },
    kind: 'planner',
    cover: './media/cover-rollout-planner.png',
    accent: 'cyan',
    storageKey: 'release-rollout-planner/release-rollout-planner.zip',
    fileLabel: 'ZIP · planner, scripts & checklists',
    fileSize: '~6 KB',
    updated: '2026-12-12',
    status: 'available',
    highlights: [
      '12-week rollout calendar (CSV, importable)',
      'Release asset and metadata checklist',
      'Playlist and press pitch drafts',
      'Pre-save / announcement copy blocks',
      'Post-release review worksheet',
    ],
    contents: [
      { label: 'README.md', detail: 'How to run the planner' },
      { label: 'rollout-calendar.csv', detail: '12 weeks, week-by-week tasks' },
      { label: 'metadata-checklist.md', detail: 'Never miss a credit or ISRC' },
      { label: 'pitch-scripts.md', detail: 'Playlist, press and DM drafts' },
      { label: 'review-worksheet.md', detail: 'What worked, what to change' },
    ],
  },
  {
    id: 'cyber-landing-pack',
    slug: 'cyber-landing-pack',
    title: 'Cyber Landing Pack',
    tagline: 'Three single-file landing pages you can edit in a text editor.',
    description:
      'Hand-built HTML/CSS landing templates for a product drop, a music release and a personal portfolio. No build step, no framework, no dependencies — open the file, change the words, put it online.',
    price: { amount: 25000, currency: 'UGX' },
    kind: 'templates',
    badge: 'New',
    cover: './media/cover-landing-pack.png',
    accent: 'lime',
    storageKey: 'cyber-landing-pack/cyber-landing-pack.zip',
    fileLabel: 'ZIP · 3 HTML templates',
    fileSize: '~8 KB',
    updated: '2026-12-12',
    status: 'available',
    highlights: [
      'Product drop landing page',
      'Music release / listening page',
      'Personal portfolio one-pager',
      'Responsive, dark-mode first',
      'No dependencies or build tools',
    ],
    contents: [
      { label: 'product-drop.html', detail: 'Waitlist + feature sections' },
      { label: 'music-release.html', detail: 'Streaming links + track list' },
      { label: 'portfolio.html', detail: 'Bio, work, contact' },
      { label: 'README.md', detail: 'Edit points and hosting notes' },
    ],
  },
  {
    id: 'client-proposal-pricing-kit',
    slug: 'client-proposal-pricing-kit',
    title: 'Client Proposal & Pricing Kit',
    tagline: 'Price clearly, send confident proposals, and get paid without awkward back-and-forth.',
    description:
      'A practical kit for freelancers and small studios. Includes a pricing calculator, ready-to-edit proposal templates, a scope-of-work checklist, invoice/payment terms, and follow-up scripts so you can close work professionally.',
    price: { amount: 35000, currency: 'UGX' },
    kind: 'kit',
    badge: 'New',
    cover: './media/cover-proposal-pricing-kit.svg',
    accent: 'amber',
    storageKey: 'client-proposal-pricing-kit/client-proposal-pricing-kit.zip',
    fileLabel: 'ZIP · templates, calculator & scripts',
    fileSize: '~5 KB',
    updated: '2026-12-12',
    status: 'available',
    highlights: [
      'Pricing calculator spreadsheet (CSV)',
      'Proposal template (Markdown + printable HTML)',
      'Scope-of-work checklist to prevent free extras',
      'Invoice & payment-terms copy/paste',
      'Client follow-up and closing scripts',
    ],
    contents: [
      { label: 'pricing-calculator.csv', detail: 'Costs, margin and package tiers' },
      { label: 'proposal-template.md/html', detail: 'Send-ready proposal' },
      { label: 'scope-of-work-checklist.md', detail: 'Define what is included' },
      { label: 'invoice-and-payment-terms.md', detail: 'Clear payment terms' },
      { label: 'follow-up-scripts.md', detail: 'Quote, reminder, close messages' },
    ],
  },
  {
    id: 'social-content-os',
    slug: 'social-content-os',
    title: 'Social Content OS (30-Day)',
    tagline: 'A simple 30-day content system to post consistently and turn attention into sales.',
    description:
      'Plan once, post consistently. A 30-day calendar, content pillars, fill-in caption templates, DM-to-sale scripts, and a weekly review sheet built for creators and small businesses.',
    price: { amount: 30000, currency: 'UGX' },
    kind: 'planner',
    badge: 'New',
    cover: './media/cover-social-content-os.svg',
    accent: 'cyan',
    storageKey: 'social-content-os/social-content-os.zip',
    fileLabel: 'ZIP · calendar, templates & scripts',
    fileSize: '~4 KB',
    updated: '2026-12-12',
    status: 'available',
    highlights: [
      '30-day content calendar (CSV, importable)',
      'Content pillar framework',
      'Fill-in caption and hook templates',
      'DM-to-sale scripts',
      'Weekly review tracker',
    ],
    contents: [
      { label: '30-day-content-calendar.csv', detail: 'Daily post plan' },
      { label: 'content-pillars.md', detail: 'What to post about' },
      { label: 'caption-templates.md', detail: 'Hooks and CTA copy' },
      { label: 'dm-to-sale-scripts.md', detail: 'Convert DMs to paid' },
      { label: 'weekly-review.md', detail: 'Track what works' },
    ],
  },
  {
    id: 'invoice-generator',
    slug: 'invoice-generator',
    title: 'Invoice Generator (Offline)',
    tagline: 'Make clean invoices and save them as PDF — no account, no internet needed.',
    description:
      'A simple offline invoice/receipt generator for freelancers and small businesses. Open the HTML app in your browser, fill in details, add line items, and print/save as PDF. Your draft stays in your browser.',
    price: { amount: 20000, currency: 'UGX' },
    kind: 'templates',
    badge: 'Software',
    cover: './media/cover-invoice-generator.svg',
    accent: 'lime',
    storageKey: 'invoice-generator/invoice-generator.zip',
    fileLabel: 'ZIP · offline HTML app',
    fileSize: '~5 KB',
    updated: '2026-12-12',
    status: 'available',
    highlights: [
      'Single-file offline HTML app (no install)',
      'Print or save invoices as PDF',
      'Line items, tax, discount, totals',
      'Save draft locally in browser',
      'Works on phone or computer',
    ],
    contents: [
      { label: 'invoice-generator.html', detail: 'The offline app' },
      { label: 'START-HERE.md', detail: 'How to use it' },
      { label: 'README.md', detail: 'Customisation tips' },
      { label: 'LICENSE.txt', detail: 'Usage licence' },
    ],
  },
  {
    id: 'independent-starter-checklist',
    slug: 'independent-starter-checklist',
    title: 'Independent Starter Checklist',
    tagline: 'The free one-page checklist to get your first release out the door.',
    description:
      'A printable, no-fluff checklist covering the 24 things that actually matter before you publish: files, credits, artwork sizes, links, and the three messages to send on launch day.',
    price: { amount: 0, currency: 'UGX' },
    kind: 'freebie',
    badge: 'Free',
    cover: './media/cover-starter-checklist.png',
    accent: 'cyan',
    filePath: './downloads/independent-starter-checklist.html',
    storageKey: 'independent-starter-checklist/independent-starter-checklist.html',
    fileLabel: 'HTML · printable checklist',
    fileSize: '~8 KB',
    updated: '2026-12-12',
    free: true,
    status: 'available',
    highlights: [
      '24-point pre-release checklist',
      'Artwork and file-format cheat sheet',
      'Launch-day message prompts',
      'Prints cleanly on one page',
    ],
    contents: [
      { label: 'Checklist', detail: 'Tick boxes, grouped by phase' },
      { label: 'Cheat sheet', detail: 'Formats, sizes and naming' },
      { label: 'Launch prompts', detail: 'Three messages to copy' },
    ],
  },
];

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function formatPrice(price: Price): string {
  if (price.amount === 0) return 'Free';
  if (price.currency === 'UGX') return `UGX ${price.amount.toLocaleString('en-UG')}`;
  return `$${price.amount.toLocaleString('en-US')}`;
}

