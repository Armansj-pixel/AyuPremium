# AyuApps

**Your Digital Life, Upgraded.**  
Premium Digital Store — Developed by Carlo Tech.

AyuApps is a mobile-first storefront for discovering and purchasing authorized digital subscriptions, applications, and services.

## Tech stack

- Next.js 15 App Router
- React 19 + TypeScript
- Tailwind CSS 4
- Supabase Auth, Postgres, and Storage

## Environment variables

Configure these variables in Vercel (Production, Preview, and Development):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

Use the matching values from the AyuApps Supabase project. Never expose a Supabase secret/service-role key in browser code or any `NEXT_PUBLIC_` variable.

For local development, copy `.env.example` to `.env.local` and fill in the project values.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Current status

- Responsive storefront UI and demo cart are available.
- Supabase browser and server clients are configured.
- Cookie-based Auth session refresh middleware is configured for Next.js 15.
- Product catalog, customer accounts, order management, payment processing, and admin dashboard are not yet implemented.
- Current storefront products and prices are demonstration content only.

## Product and licensing policy

Only list digital products and subscriptions AyuApps is authorized to distribute or resell. Each listing should clearly state the license type, validity period, delivery method, and applicable terms.

## Branding

- Store: AyuApps
- Tagline: Your Digital Life, Upgraded.
- Label: Premium Digital Store
- Developer: Carlo Tech
