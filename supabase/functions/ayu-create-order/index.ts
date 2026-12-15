import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.0";
import { toDynamicQris } from "./_shared/qris.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": Deno.env.get("AYUAPPS_SITE_URL") ?? "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const QRIS_STATIC = "00020101021126570011ID.DANA.WWW011893600915303415928402090341592840303UMI51440014ID.CO.QRIS.WWW0215ID10265721103550303UMI5204599953033605802ID5918Carlo Tech Payment6010Kab. Bogor6105168206304A796";

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const authHeader = req.headers.get("Authorization") ?? "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    if (!token) return json({ error: "Silakan masuk terlebih dahulu." }, 401);

    const url = Deno.env.get("SUPABASE_URL")!;
    const publishableKeys = (() => { try { return JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") ?? "{}"); } catch { return {}; } })();
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? publishableKeys.default ?? "";
    const secretKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? (() => {
      try { return JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}").default ?? ""; } catch { return ""; }
    })();
    if (!url || !anonKey || !secretKey) return json({ error: "Konfigurasi Supabase server belum lengkap." }, 500);

    const authClient = createClient(url, anonKey, { global: { headers: { Authorization: "Bearer " + token } }, auth: { persistSession: false } });
    const { data: authData, error: authError } = await authClient.auth.getUser(token);
    if (authError || !authData.user) return json({ error: "Sesi tidak valid. Silakan masuk kembali." }, 401);
    const user = authData.user;

    const body = await req.json();
    const requested = Array.isArray(body.items) ? body.items : [];
    if (!requested.length || requested.length > 20) return json({ error: "Keranjang kosong atau jumlah item tidak valid." }, 400);

    const quantities = new Map<string, number>();
    for (const item of requested) {
      const id = String(item.product_id ?? "");
      const qty = Number(item.quantity ?? 1);
      if (!/^[0-9a-f-]{36}$/i.test(id) || !Number.isInteger(qty) || qty < 1 || qty > 10) return json({ error: "Item keranjang tidak valid." }, 400);
      quantities.set(id, (quantities.get(id) ?? 0) + qty);
    }
    const ids = [...quantities.keys()];
    const admin = createClient(url, secretKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: products, error: productError } = await admin.from("products")
      .select("id,name,price,license_type,validity_days,delivery_method,is_active")
      .in("id", ids).eq("is_active", true);
    if (productError) throw productError;
    if (!products || products.length !== ids.length) return json({ error: "Ada produk yang sudah tidak tersedia. Muat ulang katalog." }, 409);

    const itemRows = products.map((p) => {
      const quantity = quantities.get(p.id)!;
      const unit = Number(p.price);
      return {
        product_id: p.id, product_name: p.name, license_type: p.license_type,
        validity_days: p.validity_days, unit_price: unit, quantity, line_total: unit * quantity,
      };
    });
    const subtotal = itemRows.reduce((sum, item) => sum + item.line_total, 0);
    if (!Number.isSafeInteger(subtotal) || subtotal <= 0) return json({ error: "Total pesanan tidak valid." }, 400);

    const { error: profileError } = await admin.from("profiles").upsert({
      id: user.id,
      full_name: user.user_metadata?.full_name ?? user.email?.split("@")[0] ?? "Pelanggan",
      phone: user.user_metadata?.phone ?? null,
    }, { onConflict: "id", ignoreDuplicates: true });
    if (profileError) throw profileError;

    const orderNumber = "AYU-" + new Date().toISOString().slice(0,10).replaceAll("-","") + "-" + crypto.randomUUID().slice(0,8).toUpperCase();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();
    const { data: order, error: orderError } = await admin.from("orders").insert({
      order_number: orderNumber, user_id: user.id, status: "pending_payment",
      subtotal, discount_total: 0, grand_total: subtotal,
      customer_note: typeof body.customer_note === "string" ? body.customer_note.slice(0,500) : null,
      expires_at: expiresAt,
    }).select("id,order_number,grand_total,expires_at").single();
    if (orderError) throw orderError;

    const { error: itemError } = await admin.from("order_items").insert(itemRows.map((item) => ({ ...item, order_id: order.id })));
    if (itemError) {
      await admin.from("orders").update({ status: "cancelled" }).eq("id", order.id);
      throw itemError;
    }

    let payment: { id: string; amount: number; unique_code: number } | null = null;
    for (let attempt = 0; attempt < 8 && !payment; attempt++) {
      const uniqueCode = 100 + Math.floor(Math.random() * 900);
      const amount = subtotal + uniqueCode;
      const { data, error } = await admin.from("payments").insert({
        order_id: order.id, provider: "DANA", provider_reference: orderNumber,
        payment_method: "QRIS_DANA_STATIC", amount, unique_code: uniqueCode,
        status: "pending", expires_at: expiresAt,
      }).select("id,amount,unique_code").single();
      if (!error && data) payment = data;
      else if (error.code !== "23505") throw error;
    }
    if (!payment) {
      await admin.from("orders").update({ status: "cancelled" }).eq("id", order.id);
      return json({ error: "Belum bisa membuat nominal unik. Silakan coba lagi." }, 503);
    }

    const qrisPayload = toDynamicQris(QRIS_STATIC, payment.amount);
    const { error: qrisError } = await admin.from("payments").update({ qris_payload: qrisPayload }).eq("id", payment.id);
    if (qrisError) throw qrisError;

    return json({
      order: { id: order.id, order_number: order.order_number, subtotal: Number(order.grand_total), expires_at: order.expires_at },
      payment: { id: payment.id, amount: Number(payment.amount), unique_code: payment.unique_code, qris_payload: qrisPayload, expires_at: expiresAt },
    });
  } catch (error) {
    console.error("ayu-create-order", error);
    return json({ error: "Pesanan belum dapat dibuat. Silakan coba kembali." }, 500);
  }
});