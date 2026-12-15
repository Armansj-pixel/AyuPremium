create policy "No client access to payment notifications"
on public.payment_notifications
for all
to anon, authenticated
using (false)
with check (false);
