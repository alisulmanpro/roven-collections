# Roven Collection

Storefront for **Roven Collection**, an online watch shop. Customers browse the catalogue and order on WhatsApp, with cash on delivery across Pakistan.

This repo holds the frontend. The backend comes next.

## Stack

- Next.js (App Router) with TypeScript
- Tailwind CSS v4
- Zod for data and env validation

## Getting started

This project uses **pnpm** (version pinned in `package.json`). Enable it once with `corepack enable`.

```bash
pnpm install
pnpm dev           # http://localhost:3000
pnpm build         # production build
pnpm lint
```

## Settings

| Variable | Default | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | `923279326994` | Digits only, with country code, no `+`. Checked by Zod in `src/lib/config.ts`. |

## Structure

```
src/
  app/            layout, page, global styles (design tokens and animations)
  components/     navbar, hero, ribbon, catalogue, product card, spotlight, how-to-order, footer
  lib/
    config.ts     site settings and env check
    schemas.ts    Zod schemas for products and filters
    products.ts   catalogue data and helpers (replace with the backend later)
    whatsapp.ts   wa.me links with ready-typed order messages
public/brand/     logo mark
```

## Deploy (Cloudflare Workers)

The site runs on Cloudflare Workers through the OpenNext adapter (`@opennextjs/cloudflare`).

```bash
pnpm preview       # build and run locally in the Workers runtime
pnpm run deploy    # build and deploy (needs `pnpm exec wrangler login` once)
```

With Cloudflare Workers Builds (Git connected):

- Build command: `pnpm exec opennextjs-cloudflare build` (not `pnpm build`, which only runs `next build`)
- Deploy command: `npx wrangler deploy`

Then add the domain in the Worker under Settings, Domains & Routes, Custom Domain. Config lives in `wrangler.jsonc` and `open-next.config.ts`.

## Notes

- Brand colours and fonts live in `src/app/globals.css` (`@theme`). Fonts: Barlow Condensed, Instrument Serif, Inter.
- Animations are CSS only and switch off for people who prefer reduced motion.
- Products 02 to 08 in `src/lib/products.ts` are placeholders until the real stock list is ready.
