"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import { ArrowLeft, CheckCircle2, Clock3, Copy, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type CartItem={product_id:string;quantity:number};
type CheckoutResult={order:{id:string;order_number:string;subtotal:number;expires_at:string};payment:{id:string;amount:number;unique_code:number;qris_payload:string;expires_at:string}};
const money=(n:number)=>new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(n);

export default function CheckoutPage(){
  const supabase=useMemo(()=>createClient(),[]);
  const router=useRouter();
  const [items,setItems]=useState<CartItem[]>([]);
  const [result,setResult]=useState<CheckoutResult|null>(null);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [status,setStatus]=useState("pending_payment");
  const [seconds,setSeconds]=useState(900);
  const [copied,setCopied]=useState(false);
  const [ready,setReady]=useState(false);

  useEffect(()=>{(async()=>{
    const {data:{user}}=await supabase.auth.getUser();
    if(!user){router.replace("/login?next=/checkout");return;}
    try{const raw=sessionStorage.getItem("ayuapps_cart");setItems(raw?JSON.parse(raw):[]);}catch{setItems([]);}
    setReady(true);
  })();},[router,supabase]);

  const createOrder=async()=>{
    if(!items.length){setError("Keranjang kosong. Kembali ke katalog untuk memilih produk.");return;}
    setBusy(true);setError("");
    const {data,error}=await supabase.functions.invoke("ayu-create-order",{body:{items}});
    setBusy(false);
    if(error||data?.error){setError(data?.error??error?.message??"Pesanan gagal dibuat.");return;}
    setResult(data as CheckoutResult);
    sessionStorage.removeItem("ayuapps_cart");
  };

  useEffect(()=>{
    if(!result)return;
    const poll=async()=>{
      const {data,error}=await supabase.from("orders").select("status,expires_at").eq("id",result.order.id).maybeSingle();
      if(!error&&data){setStatus(data.status);if(data.status==="pending_payment"&&data.expires_at){setSeconds(Math.max(0,Math.floor((new Date(data.expires_at).getTime()-Date.now())/1000)));}}
    };
    poll();
    const timer=window.setInterval(poll,5000);
    return()=>window.clearInterval(timer);
  },[result,supabase]);

  const countdown=String(Math.floor(seconds/60)).padStart(2,"0")+":"+String(seconds%60).padStart(2,"0");
  const copyAmount=async()=>{await navigator.clipboard.writeText(String(result?.payment.amount??""));setCopied(true);window.setTimeout(()=>setCopied(false),1800);};

  if(!ready)return <main className="min-h-screen bg-[#080a14] p-8 text-white">Memuat checkout…</main>;
  return <main className="min-h-screen bg-[#080a14] px-4 py-8 text-white sm:px-6">
    <div className="mx-auto max-w-5xl">
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"><ArrowLeft size={16}/> Kembali ke AyuApps</Link>
      <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_380px]">
        <section className="rounded-3xl border border-white/10 bg-white/[0.05] p-6 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[.24em] text-violet-300">Secure checkout</p>
          <h1 className="mt-3 text-3xl font-semibold">Pembayaran QRIS DANA</h1>
          <p className="mt-2 text-sm leading-6 text-slate-400">Gunakan aplikasi pembayaran apa pun yang mendukung QRIS. Bayar tepat sesuai nominal unik agar pesanan terdeteksi otomatis.</p>
          {!result? <div className="mt-8">
            {items.length===0?<div className="rounded-2xl border border-white/10 p-5 text-sm text-slate-400">Keranjang kosong. <Link href="/" className="text-violet-300 underline">Kembali ke katalog</Link></div>:<>
              <div className="rounded-2xl border border-white/10 bg-black/20 p-5"><h2 className="font-semibold">Ringkasan pembelian</h2><p className="mt-2 text-xs text-slate-400">{items.length} jenis produk dalam keranjang. Harga akan diverifikasi ulang dari katalog saat pesanan dibuat.</p></div>
              {error&&<p className="mt-4 rounded-xl bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}
              <button onClick={createOrder} disabled={busy} className="mt-6 w-full rounded-xl bg-violet-500 px-5 py-4 font-semibold hover:bg-violet-400 disabled:opacity-50">{busy?"Membuat tagihan…":"Buat pesanan & tampilkan QRIS"}</button>
            </>}
          </div>:<div className="mt-7">
            {status==="paid"?<div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-7 text-center"><CheckCircle2 className="mx-auto text-emerald-300" size={42}/><h2 className="mt-4 text-2xl font-semibold">Pembayaran diterima</h2><p className="mt-2 text-sm text-slate-300">Pesanan {result.order.order_number} sudah tercatat lunas. Kami akan memproses pengiriman digitalnya.</p><Link href="/account" className="mt-6 inline-block rounded-xl bg-emerald-400 px-5 py-3 font-semibold text-slate-950">Lihat pesanan</Link></div>
            :status==="expired"||status==="cancelled"?<div className="rounded-2xl bg-amber-400/10 p-6 text-amber-200">Tagihan telah kedaluwarsa. Buat pesanan baru dari katalog.</div>
            :<div className="grid gap-6 sm:grid-cols-2">
              <div className="rounded-2xl bg-white p-5 text-center"><QRCodeSVG value={result.payment.qris_payload} size={230} level="M" includeMargin className="mx-auto max-w-full"/><p className="mt-3 text-xs font-semibold text-slate-700">CARLO TECH PAYMENT · QRIS</p></div>
              <div className="space-y-4">
                <div><p className="text-xs text-slate-400">Nomor pesanan</p><p className="mt-1 break-all font-semibold">{result.order.order_number}</p></div>
                <div><p className="text-xs text-slate-400">Total produk</p><p className="mt-1 text-lg">{money(result.order.subtotal)}</p></div>
                <div className="rounded-2xl border border-violet-400/30 bg-violet-400/10 p-4"><p className="text-xs text-violet-200">Nominal yang harus dibayar</p><p className="mt-1 text-2xl font-bold">{money(result.payment.amount)}</p><button onClick={copyAmount} className="mt-2 inline-flex items-center gap-2 text-xs text-violet-200"><Copy size={13}/>{copied?"Tersalin":"Salin nominal"}</button></div>
                <div className="flex items-center gap-2 text-sm text-amber-200"><Clock3 size={16}/> Berlaku {countdown}</div>
                <p className="text-xs leading-5 text-slate-400">Jangan membulatkan nominal. Sistem akan memeriksa notifikasi DANA dan mencocokkan nominal unik secara otomatis.</p>
              </div>
            </div>}
          </div>}
        </section>
        <aside className="h-fit rounded-3xl border border-white/10 bg-white/[0.05] p-6">
          <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-violet-500/15 text-violet-300"><ShieldCheck/></span><div><b className="block">Pembayaran terpantau</b><small className="text-xs text-slate-400">QRIS DANA · nominal unik</small></div></div>
          <div className="my-6 border-t border-white/10"/>
          <p className="text-sm font-semibold">Cara membayar</p>
          <ol className="mt-4 space-y-3 text-sm leading-5 text-slate-400"><li>1. Buka DANA atau aplikasi QRIS pilihanmu.</li><li>2. Pilih Scan QR lalu arahkan ke kode QR di layar.</li><li>3. Pastikan nominal sama persis dengan tagihan.</li><li>4. Selesaikan pembayaran dan tunggu status berubah menjadi lunas.</li></ol>
          <p className="mt-6 text-xs leading-5 text-slate-500">Jika status belum berubah setelah membayar, simpan bukti transaksi dan hubungi bantuan AyuApps.</p>
        </aside>
      </div>
      <p className="mt-8 text-center text-xs text-slate-600">AyuApps · Developed by Carlo Tech</p>
    </div>
  </main>;
}
