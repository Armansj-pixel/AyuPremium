# AyuApps — Supabase & DANA Setup

## 1. Configure the DANA notification secret

In Supabase project `qkflwlsyflmddsbaufis`:
1. Open **Project Settings → Edge Functions → Secrets**.
2. Add `AYU_DANA_NOTIF_SECRET` with a long random value (at least 32 characters).
3. Save. Do not put this value in GitHub, Vercel frontend variables, or any `NEXT_PUBLIC_` variable.

The webhook rejects requests unless the `x-notif-secret` header matches this secret.

## 2. Add an AyuApps action to MacroDroid

Keep the existing SIMPIN HTTP Request action. Add a second HTTP Request action to the same DANA notification trigger:

- Method: `POST`
- URL: `https://qkflwlsyflmddsbaufis.supabase.co/functions/v1/ayu-dana-notif`
- Header: `x-notif-secret: <the exact AYU_DANA_NOTIF_SECRET value>`
- Header: `Content-Type: text/plain`
- Body: MacroDroid Magic Text → **Notification Text**

The webhook only accepts the DANA notification pattern `Rp... diterima di Carlo Tech Payment` and matches the exact amount to one unexpired pending AyuApps QRIS bill. Keep the SIMPIN action separate; do not replace its endpoint. SIMPIN is currently paused. Before SIMPIN is reactivated alongside AyuApps, coordinate non-overlapping unique-amount ranges across both projects; a shared static merchant notification contains the amount and merchant name, not the originating app/order ID.

## 3. Set the first administrator

1. Register your own customer account at `/login`.
2. In Supabase SQL Editor, set the role for that exact account email:

```sql
update auth.users
set raw_app_meta_data =
  coalesce(raw_app_meta_data, '{}'::jsonb) || jsonb_build_object('role', 'admin')
where lower(email) = lower('YOUR_LOGIN_EMAIL');
```

3. Sign out and sign in again so the refreshed JWT contains the admin claim.
4. Open `/admin`.

Only trusted administrators should receive this role.

## 4. Publish products

Add each product in `/admin`. New products are created inactive. Verify distribution rights, license type, price, validity, and delivery method before activating them. The storefront intentionally has no placeholder products or prices.

## 5. Test safely

1. Create one low-value test product with valid distribution rights and activate it.
2. Place a test order using a small amount.
3. Scan the QRIS and complete a real small payment.
4. Confirm MacroDroid receives the DANA notification and posts HTTP 200 to the AyuApps endpoint.
5. Confirm the payment and order become `paid`, and the notification log shows `matched`.
6. Also verify a random notification is logged as `unmatched` and does not change any order.

A successful HTTP 200 from MacroDroid means the webhook received the request; it does not by itself prove that an order was paid.
