# AyuApps

**Your Digital Life, Upgraded.**  
Premium Digital Store — Developed by Carlo Tech.

AyuApps is a mobile-first storefront for discovering and purchasing digital subscriptions, applications, and services that AyuApps is authorized to distribute.

## Tech stack

- Next.js 15 App Router, React 19, TypeScript, Tailwind CSS 4
- Supabase Auth, Postgres, Row Level Security, and Edge Functions
- QRIS DANA static merchant QR with unique payment amount
- MacroDroid DANA notification forwarding

## Environment variables

Configure in Vercel (Production, Preview, Development):
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

Use the AyuApps project values. Never expose a Supabase secret/service-role key in browser code or any `NEXT_PUBLIC_` variable.

## Routes

- `/` — live product catalog and cart
- `/login` — customer sign in and registration
- `/checkout` — create order and pay with QRIS DANA
- `/account` — customer profile and order history
- `/admin` — product administration (requires `app_metadata.role=admin`)

## Payment flow

1. Authenticated customer creates an order through the `ayu-create-order` Edge Function.
2. Server verifies active products and prices from Postgres, then creates order items and a pending DANA payment.
3. A unique amount is added to the order total. The static DANA QRIS EMV payload is amended with that amount and its CRC is recalculated.
4. Customer scans the QRIS. MacroDroid forwards DANA notification text to `ayu-dana-notif`.
5. The webhook matches the exact amount against one unexpired pending AyuApps payment and marks the payment/order paid.
6. Unmatched, duplicate, and invalid notifications are logged in `payment_notifications`.

The DANA account/merchant is the same Carlo Tech Payment account used by SIMPIN. AyuApps uses its own Supabase project, tables, functions, and webhook endpoint. Keep the SIMPIN MacroDroid HTTP action; add a second HTTP action for AyuApps.

## One-time Supabase setup

Follow [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) to configure the notification secret and MacroDroid action, and to grant the first admin role.

## Product and licensing policy

Only publish products AyuApps is authorized to distribute or resell. Each listing must clearly state license type, validity, delivery method, and terms. Do not publish shared accounts or unauthorized access.

## Branding

- Store: AyuApps
- Tagline: Your Digital Life, Upgraded.
- Developer: Carlo Tech
