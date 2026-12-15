"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, RefreshCw } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Item={id:string;product_name:string;quantity:number;license_type:string};
type Payment={amount:number;status:string;provider:string};
type Order={id:string;order_number:string;status:string;grand_total:number;created_at:string;expires_at:string|null;order_items:Item[];payments:Payment[]};
const money=(n:number)=>new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(n);

export default function AdminOrdersPage(){
 const supabase=useMemo(()=>createClient(),[]);const router=useRouter();
 const [allowed,setAllowed]=useState(false);const [loading,setLoading]=useState(true);const [orders,setOrders]=useState<Order[]>([]);const [notes,setNotes]=useState<Record<string,string>>({});const [busy,setBusy]=useState("");const [error,setError]=useState("");
 const load=useCallback(async()=>{const {data,error}=await supabase.from("orders").select("id,order_number,status,grand_total,created_at,expires_at,order_items(id,product_name,quantity,license_type),payments(amount,status,provider)").order("created_at",{ascending:false}).limit(60);if(error){setError(error.message);return;}setOrders((data??[]) as unknown as Order[]);},[supabase]);
 useEffect(()=>{(async()=>{const {data:{user}}=await supabase.auth.getUser();if(!user){router.replace("/login?next=/admin/orders");return;}if(user.app_metadata?.role!=="admin"){setLoading(false);return;}setAllowed(true);await load();setLoading(false);})();},[router,supabase,load]);
 const setProcessing=async(o:Order)=>{setBusy(o.id);setError("");const {error}=await supabase.from("orders").update({status:"processing"}).eq("id",o.id).eq("status","paid");if(error)setError(error.message);await load();setBusy("");};
 const deliver=async(o:Order)=>{const note=(notes[o.id]??"").trim();if(!note){setError("Isi catatan atau detail pengiriman sebelum menyelesaikan pesanan.");return;}if(!o.order_items?.length){setError("Item pesanan tidak ditemukan.");return;}setBusy(o.id);setError("");for(const item of o.order_items){const {data:existing,error:findError}=await supabase.from("digital_deliveries").select("id").eq("order_item_id",item.id).maybeSingle();if(findError){setError(findError.message);setBusy("");return;}const payload={status:"delivered",delivery_note:note,delivered_at:new Date().toISOString()};const result=existing?await supabase.from("digital_deliveries").update(payload).eq("id",existing.id):await supabase.from("digital_deliveries").insert({order_item_id:item.id,...payload});if(result.error){setError(result.error.message);setBusy("");return;}}
 const {error}=await supabase.from("orders").update({status:"completed",completed_at:new Date().toISOString()}).eq("id",o.id).in("status",["paid","processing"]);if(error)setError(error.message);else setNotes(s=>({...s,[o.id]:""}));await load();setBusy("");};
 if(loading)return <main className="min-h-screen bg-[#080a14] p-8 text-white">Memuat pesanan…</main>;
 if(!allowed)return <main className="min-h-screen bg-[#080a14] p-8 text-white"><Link href="/admin" className="text-violet-300">← Dashboard</Link><h1 className="mt-8 text-2xl font-semibold">Akses admin diperlukan</h1></main>;
 return <main className="min-h-screen bg-[#080a14] px-4 py-8 text-white sm:px-6"><div className="mx-auto max-w-5xl">
  <Link href="/admin" className="inline-flex items-center gap-2 text-sm text-slate-400"><ArrowLeft size={16}/> Dashboard admin</Link>
  <div className="mt-7 flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs uppercase tracking-[.22em] text-violet-300">Order management</p><h1 className="mt-2 text-3xl font-semibold">Pesanan pelanggan</h1></div><button onClick={load} className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-sm"><RefreshCw size={15}/> Refresh</button></div>
  {error&&<p className="mt-5 rounded-xl bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}
  <div className="mt-6 space-y-4">{orders.length===0?<div className="rounded-2xl border border-dashed border-white/10 p-8 text-center text-slate-400">Belum ada pesanan masuk.</div>:orders.map(o=><article key={o.id} className="rounded-2xl border border-white/10 bg-white/[0.05] p-5">
   <div className="flex flex-wrap items-start justify-between gap-3"><div><b className="text-lg">{o.order_number}</b><p className="mt-1 text-xs text-slate-500">{new Date(o.created_at).toLocaleString("id-ID")}</p></div><span className={"rounded-full px-3 py-1 text-xs font-semibold "+(o.status==="completed"?"bg-emerald-400/10 text-emerald-300":o.status==="paid"||o.status==="processing"?"bg-violet-400/10 text-violet-200":"bg-amber-400/10 text-amber-200")}>{o.status.replaceAll("_"," ")}</span></div>
   <div className="mt-4 space-y-2">{(o.order_items??[]).map(item=><div key={item.id} className="flex justify-between gap-3 text-sm"><span>{item.product_name} × {item.quantity}<small className="ml-2 text-slate-500">{item.license_type}</small></span></div>)}</div>
   <div className="mt-4 flex flex-wrap justify-between gap-3 border-t border-white/10 pt-3 text-sm"><span className="text-slate-400">Total tagihan QRIS</span><b>{money(Number(o.payments?.[0]?.amount??o.grand_total))}</b></div>
   {o.status==="paid"&&<button disabled={busy===o.id} onClick={()=>setProcessing(o)} className="mt-4 rounded-xl border border-violet-300/30 px-4 py-2 text-sm text-violet-200 disabled:opacity-50">{busy===o.id?"Memproses…":"Mulai proses pesanan"}</button>}
   {(o.status==="paid"||o.status==="processing")&&<div className="mt-4"><label className="block text-xs font-semibold text-slate-300">Detail akses / catatan pengiriman digital<textarea value={notes[o.id]??""} onChange={e=>setNotes(s=>({...s,[o.id]:e.target.value}))} rows={3} className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 p-3 text-sm outline-none focus:border-violet-400" placeholder="Masukkan kode lisensi atau instruksi pengiriman yang menjadi hak pelanggan…"/></label><button disabled={busy===o.id} onClick={()=>deliver(o)} className="mt-3 inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-slate-950 disabled:opacity-50"><CheckCircle2 size={16}/>{busy===o.id?"Menyimpan…":"Kirim akses & tandai selesai"}</button></div>}
  </article>)}</div>
 </div></main>;
}
