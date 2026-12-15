import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.0";

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const expectedSecret = Deno.env.get("AYU_DANA_NOTIF_SECRET") ?? "";
  const receivedSecret = req.headers.get("x-notif-secret") ?? "";
  if (!expectedSecret || !safeEqual(receivedSecret, expectedSecret)) return json({ error: "Unauthorized" }, 401);

  const url = Deno.env.get("SUPABASE_URL")!;
  const secretKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? (() => {
    try { return JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}").default ?? ""; } catch { return ""; }
  })();
  if (!url || !secretKey) return json({ error: "Server configuration missing" }, 503);

  const rawText = (await req.text()).slice(0, 4000);
  const amountMatch = rawText.match(/Rp\s*([0-9][0-9.,]*)/i);
  const amountText = amountMatch?.[1]?.replace(/[.,]/g, "") ?? "";
  const amount = amountText ? Number(amountText) : null;
  const isMerchantNotification = /Carlo\s*Tech\s*Payment/i.test(rawText);
  const admin = createClient(url, secretKey, { auth: { persistSession: false, autoRefreshToken: false } });

  if (!amount || !Number.isSafeInteger(amount) || !amountMatch) {
    await admin.from("payment_notifications").insert({
      raw_text: rawText, detected_amount: amount, match_status: "invalid",
    });
    return json({ received: true, matched: false, reason: "invalid_notification" });
  }

  const now = new Date().toISOString();
  const { data: candidates, error: lookupError } = await admin.from("payments")
    .select("id,order_id,amount")
    .eq("provider", "DANA").eq("status", "pending")
    .eq("amount", amount).gt("expires_at", now).limit(2);
  if (lookupError) {
    console.error("ayu-dana-notif lookup", lookupError);
    return json({ error: "Temporary database error" }, 503);
  }

  if (!candidates || candidates.length !== 1) {
    const matchStatus = candidates && candidates.length > 1 ? "duplicate" : "unmatched";
    await admin.from("payment_notifications").insert({
      raw_text: rawText, detected_amount: amount, match_status: matchStatus,
    });
    return json({ received: true, matched: false, reason: matchStatus });
  }

  const candidate = candidates[0];
  const paidAt = new Date().toISOString();
  const { data: updated, error: updateError } = await admin.from("payments")
    .update({
      status: "paid", paid_at: paidAt,
      raw_callback: { source: "macrodroid_dana_notification", notification_text: rawText, detected_amount: amount },
    })
    .eq("id", candidate.id).eq("status", "pending")
    .select("id,order_id").maybeSingle();
  if (updateError) {
    console.error("ayu-dana-notif payment update", updateError);
    return json({ error: "Payment update failed" }, 503);
  }
  if (!updated) {
    await admin.from("payment_notifications").insert({
      raw_text: rawText, detected_amount: amount, matched_payment_id: candidate.id, match_status: "duplicate",
    });
    return json({ received: true, matched: false, reason: "already_processed" });
  }

  const { error: orderError } = await admin.from("orders").update({
    status: "paid", paid_at: paidAt,
  }).eq("id", updated.order_id).eq("status", "pending_payment");
  if (orderError) {
    console.error("ayu-dana-notif order update", orderError);
    return json({ error: "Order update failed after payment was recorded" }, 503);
  }

  await admin.from("payment_notifications").insert({
    raw_text: rawText, detected_amount: amount, matched_payment_id: candidate.id, match_status: "matched",
  });
  return json({ received: true, matched: true, payment_id: candidate.id });
});