alter table public.payments
  add column if not exists unique_code integer,
  add column if not exists qris_payload text;

create unique index if not exists payments_pending_amount_unique
  on public.payments (amount)
  where status = 'pending';

create index if not exists payments_provider_reference_idx
  on public.payments (provider, provider_reference);

create table if not exists public.payment_notifications (
  id uuid primary key default gen_random_uuid(),
  provider text not null default 'DANA',
  raw_text text not null,
  detected_amount numeric(14,2),
  matched_payment_id uuid references public.payments(id) on delete set null,
  match_status text not null default 'unmatched'
    check (match_status in ('matched','unmatched','invalid','duplicate')),
  received_at timestamptz not null default now()
);

alter table public.payment_notifications enable row level security;
revoke all on public.payment_notifications from anon, authenticated;
grant all on public.payment_notifications to service_role;

insert into public.categories (name, slug, description, sort_order, is_active)
values
  ('Entertainment','entertainment','Streaming, musik, dan hiburan digital.',1,true),
  ('Productivity','productivity','Aplikasi kerja, belajar, dan produktivitas.',2,true),
  ('Creativity','creativity','Tools desain dan kreasi konten.',3,true),
  ('AI & Tools','ai-tools','Layanan AI dan tools digital.',4,true),
  ('Utilities','utilities','Layanan dan kebutuhan digital lainnya.',5,true)
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  sort_order = excluded.sort_order,
  is_active = true;
