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

## Database (Supabase + Prisma)

Postgres on Supabase, used through Prisma 7 (`prisma/schema.prisma`). The design doc is linked at the top of the schema file.

```bash
pnpm db:migrate    # create a migration after changing the schema (needs a database URL)
pnpm db:deploy     # apply migrations
pnpm db:seed       # add the starter catalogue (only when the products table is empty)
```

Environment variables (Vercel's Supabase integration sets them with the `ROVEN_` prefix; `DATABASE_URL` works locally):

- `ROVEN_POSTGRES_URL`: pooled URL, used by the running site
- `ROVEN_POSTGRES_URL_NON_POOLING`: direct URL, used for migrations

`pnpm build` runs `scripts/build.mjs`: generate the Prisma client, apply migrations and seed (only when a database URL is set), then `next build`.

All tables have Row Level Security turned on with no policies, so the Supabase REST API cannot read them. The site reads and writes through Prisma only.

## API

Route handlers live in `src/app/api/v1/`. Every handler is wrapped by `route()` from `src/server/api/handler.ts`, which gives the same rules to all APIs: Origin check on writes, login and role check, Zod validation (use `z.strictObject`), rate limits, one JSON error shape, `Cache-Control: no-store`. POST calls that must not run twice use `withIdempotency()`.

Public read APIs (`products`, `categories`, `settings/public`) answer with `Cache-Control` and an ETag, and read through `unstable_cache` with tags (`products`, `categories`, `settings`). Admin APIs call `revalidateTag()` after a change. Pages read the same data through `src/server/catalog.ts`, which falls back to the starter list if there is no database.

Team login uses Supabase Auth with an httpOnly cookie. The first admin is created on the first build when `ROVEN_ADMIN_EMAIL` and `ROVEN_ADMIN_PASSWORD` are set (remove the password variable afterwards). Other env: `NEXT_PUBLIC_ROVEN_SUPABASE_URL`, `NEXT_PUBLIC_ROVEN_SUPABASE_PUBLISHABLE_KEY`, `ROVEN_SUPABASE_SERVICE_ROLE_KEY`.

## WhatsApp order alerts

Off until these are set in Vercel (never in the repo). Then switch alerts on and add numbers in Admin → Settings → Order alerts.

- `ROVEN_WHATSAPP_TOKEN`: permanent access token of the Meta WhatsApp Business app
- `ROVEN_WHATSAPP_PHONE_NUMBER_ID`: id of the sending business number (not the number itself)
- `ROVEN_WHATSAPP_TEMPLATE` (optional): approved template with 4 body values: order number, items, city, total. Without it, WhatsApp only delivers to numbers that messaged the shop in the last 24 hours.
- `ROVEN_WHATSAPP_TEMPLATE_LANG` (optional, default `en`)

Free plain-text alerts (no template) with the webhook, so no alert is lost outside the 24-hour window:

- `ROVEN_WHATSAPP_VERIFY_TOKEN`: any random text of 16+ characters; type the same text in the Meta app under WhatsApp → Configuration → Webhook
- `ROVEN_WHATSAPP_APP_SECRET`: Meta app → App settings → Basic → App secret
- Webhook URL: `https://rovencollection.com/api/v1/whatsapp/webhook`, subscribe to the `messages` field

An alert number's window opens each time it messages the shop's number. Alerts that arrive while it is closed are held (newest 50 per number) and sent with that number's next message, e.g. "orders".

## Admin panels

- **SEO** (admin, seo): product search titles and descriptions with a Google preview, home and All watches page text, Google Search Console code.
- **Developer** (admin, developer): database check, host settings (set or not, never values), cache refresh, audit log.

## Deploy (Vercel)

The site runs on Vercel (free plan) with the domain's DNS on Cloudflare. Connect the repository in Vercel and add the Supabase integration; the build command is the default `pnpm build`.

## Notes

- Brand colours and fonts live in `src/app/globals.css` (`@theme`). Fonts: Barlow Condensed, Instrument Serif, Inter.
- Animations are CSS only and switch off for people who prefer reduced motion.
- Products 02 to 08 in `src/lib/products.ts` are placeholders until the real stock list is ready.
