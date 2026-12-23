# Karma Labs website

Frontend for karmalabs.cc, built with Next.js (App Router), React, TypeScript, Tailwind CSS v4, Framer Motion and Lucide icons. Frontend only: no backend, database, auth or payment gateway.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run start      # serve the production build
npm run typecheck  # TypeScript only
```

Deploys to Vercel with no extra configuration.

## Things to configure before launch

All site-wide settings live in **`lib/constants.ts`**.

### Payment links

Every "Get started" button on the site reads from `SERVICE_LINKS`:

```ts
tgAds: {
  details: "/services/tg-ads",
  payment: "#PAYMENT_LINK_TG_ADS", // ← replace with the real checkout URL
},
```

Replace each `payment` placeholder with a checkout URL. No page needs to change.

While a link is still a placeholder (anything starting with `#PAYMENT_LINK`), its buttons send visitors to `/contact?service=<slug>&intent=get-started` instead. The contact page then preselects the service and says checkout is coming soon. Once a real URL is set, the buttons go straight to checkout (external URLs open in a new tab).

Each payment button also carries `data-payment-link` and `data-payment-placeholder` attributes, which you can use for analytics or QA.

### Plans, prices, `/checkout`, and "Make a payment" buttons

Plans and prices live in `data/services.ts`, in each service's `pricing` field (Chrome Extension Installs, Reddit Comments & Posts and TG-Ads have plans; the rest show "Get a quote"). They appear on each service page, on cards ("From $X") and on `/pricing`.

Every plan has a **Make a payment** button (`components/pricing/pay-button.tsx`). By default (while `lib/payments.ts` uses `#PAYMENT_LINK_*` placeholders), clicking it routes to an isolated per-service checkout page **`/checkout/<slug>?plan=<paymentKey>`** (Red theme for Reddit, Blue for TG, Yellow for other services), which has 3 sections:

1. **Order details & plan selection** (service, plan, add-on toggle, pillar theme).
2. **Payment method & checkout** (Cryptomus, Stripe via `POST /api/payments/checkout` -> Ispier MCP, plus live status polling via `GET /api/payments/invoice/[id]` and a Payment Successful popup).
3. **Contact / message section** (wired to `POST /api/contact`).

To override a plan with a static external URL instead, replace its `#PAYMENT_LINK_*` value in `lib/payments.ts`.

### Environment variables (`.env` / `.env.example`)

- **Ispier Payment Gateway:** `ISPIER_MCP_URL`, `ISPIER_API_KEY`
- **Nodemailer SMTP:** `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `CONTACT_TO_EMAIL`

Email HTML/text templates live in `lib/server/email-templates.ts` and are sent via `lib/server/mailer.ts`.

### Contact details

`CONTACT.email` (`karmalabsofficial@gmail.com`) and `CONTACT.telegram` (`KarmaLabsOfficial`) are configured in `lib/constants.ts`.

### Contact form

`lib/contact.ts` → `submitContactForm()` posts to `POST /api/contact`, which validates the submission and emails `CONTACT_TO_EMAIL` via Nodemailer.

### Legal pages

`/terms` and `/privacy` are placeholders with section headings only.

## Project structure

```
app/
  layout.tsx               root layout, fonts, metadata, navbar + footer
  page.tsx                 homepage
  globals.css              design tokens (@theme) and utilities
  solutions/  products/  about/  contact/  terms/  privacy/
  services/[slug]/         one statically generated page per service/product
  not-found.tsx  icon.svg

components/
  layout/                  navbar (dropdowns + mobile menu), footer
  home/                    hero, hero visual, sections, category art
  services/                service card, detail template, FAQ, payment CTA
  products/                product card
  mockups/                 product-style UI visuals for each service
  contact/                 contact form
  ui/                      button, container, section heading, page hero, icons
  brand/                   logo
  motion/                  motion provider (reduced motion) and reveal

data/
  services.ts              all service and product content (single source of truth)
  categories.ts            the three pillars and their colours
  products.ts  navigation.ts

lib/
  constants.ts             site config, contact details, SERVICE_LINKS
  contact.ts               form validation + placeholder submit
  utils.ts                 cn() helper
```

## Editing content

All copy for the seven services and products (hero, overview, problems, features, steps, benefits, demo text and FAQs) is in `data/services.ts`. Edit there and every card, menu and detail page updates.

To add a service: add an entry to `services`, a matching key to `SERVICE_LINKS`, and (optionally) a visual in `components/mockups/`.

## Hidden page: Reddit account preview

`/reddit/acc-preview` shows the Reddit accounts used for posts and comments: a profile screenshot on the left of each card, with a yellow "X+ Year Old" label, and the profile's karma, contributions, age, achievements and trophies on the right. It isn't linked from the menu or footer and is marked `noindex`, so share it by link.

- Accounts live in `data/reddit-accounts.ts`; screenshots live in `public/reddit-accounts/`.
- To add one: save a cropped profile screenshot (username blurred) in that folder and add an entry with its width and height.
- Usernames are blurred and not shown. To show them with a "View on Reddit" link, set `SHOW_USERNAMES = true` and use unblurred screenshots.

## Design system: refined neobrutalism

The original Karma Labs palette and type, calmed down for a premium, professional feel: warm cream paper, 2px ink outlines, small hard offset shadows (no blur, no gradients), plenty of white space, and Archivo Black headlines with an italic Inter accent line. Red, blue and yellow are used as accents (icon tiles, thin colour strips on cards, one highlighted word in the hero) rather than as full-colour blocks. Buttons rest on a small hard shadow, lift on hover and press flat on click. Tokens live in `app/globals.css` under `@theme`.

| Token | Value | Use |
| --- | --- | --- |
| `paper` | `#F3EFE5` | Page background (with `bg-grid-ink`) |
| `cream` | `#FFFDF8` | Cards and light sections |
| `ink` | `#111315` | Text, outlines, shadows, dark sections |
| `red` / `red-soft` / `red-deep` | `#D63D52` / `#F8D2D8` / `#A82338` | Community Marketing, primary buttons |
| `blue` / `blue-soft` / `blue-deep` | `#245CA7` / `#D3E0F3` / `#1C4C8E` | Intelligence & Research, italic accents |
| `yellow` / `yellow-soft` / `yellow-deep` | `#FFD454` / `#FFF0B8` / `#7A5A00` | Automation & Technology, highlights |
| `mint`, `coral` | `#7ED6A4`, `#F2949F` | Success and "don't" states |

Outlines: `border-2 border-ink` on cards, buttons and stickers. Shadows: `shadow-nb-sm` (2px), `shadow-nb` (4px), `shadow-nb-md` (5px), `shadow-nb-lg` (6px), all solid ink.

Type scale: `text-display` (up to ~74px), `text-h2` (sections, up to 56px), `text-h3`, `text-lead`, `text-eyebrow` (small uppercase labels). Headline colour blocks use `<Mark tone="red|blue|yellow">` from `components/ui/section-heading.tsx`.

Each pillar has its own colour (`categoryTheme` in `data/categories.ts`): Community is red, Intelligence is blue, Automation is yellow. White text sits on red, blue and ink; ink text sits on yellow, cream and paper. Every pair meets WCAG AA.

Typefaces: Archivo Black for headlines and Inter for everything else, self-hosted through `@fontsource`, so the build needs no network access to font services.

Motion respects the visitor's reduced-motion setting everywhere, including the service marquee, which becomes a scrollable row.

### Logo files

`components/brand/` holds the logo images:

- `karma-labs-logo.png`: the original logo
- `karma-labs-mascot.png`: the mascot tile without the label (navbar, footer)
- `karma-labs-face.png`: the face crop (avatars, favicon)

The "KARMA LABS" label next to the mascot is live text, so it stays sharp. The source logo is only 95×100 px, so the mascot is shown small. To use a sharper version, replace these PNGs with larger ones (keep the file names; a 400px+ square export works well). The favicon is `app/icon.svg`, which embeds the face crop.

## Content notes

The site contains no testimonials, client logos or performance figures. Numbers inside the product mockups (thread scores, account counts, balances) are illustrative interface content, and the service demo sections are labelled "Interface shown for illustration".
