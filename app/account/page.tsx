"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, LogOut, PackageCheck, UserRound } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
const money=(n:number)=>new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(n);
type Order={id:string;order_number:string;status:string;grand_total:number;created_at:string;payments:{amount:number;status:string;provider:string}[]};
export default function AccountPage(){
 const supabase=useMemo(()=>createClient(),[]);const router=useRouter();
 const [email,setEmail]=useState("");const [name,setName]=useState("");const [orders,setOrders]=useState<Order[]>([]);const [loading,setLoading]=useState(true);
 useEffect(()=>{(async()=>{const {data:{user}}=await supabase.auth.getUser();if(!user){router.replace("/login");return;}setEmail(user.email??"");setName(user.user_metadata?.full_name??"Pelanggan");const {data}=await supabase.from("orders").select("id,order_number,status,grand_total,created_at,payments(amount,status,provider)").order("created_at",{ascending:false}).limit(30);setOrders((data??[]) as unknown as Order[]);setLoading(false);})();},[router,supabase]);
 const logout=async()=>{await supabase.auth.signOut();router.replace("/");router.refresh();};
 return <main className="min-h-screen bg-[#080a14] px-4 py-8 text-white sm:px-6"><div className="mx-auto max-w-4xl">
  <Link href="/" className="inline-flex items-center gap-2 text-sm text-slate-400"><ArrowLeft size={16}/> Beranda</Link>
  <div className="mt-8 flex flex-wrap items-center justify-between gap-4"><div><p className="text-xs uppercase tracking-[.22em] text-violet-300">My AyuApps</p><h1 className="mt-2 text-3xl font-semibold">Akun saya</h1></div><button onClick={logout} className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-sm text-slate-300"><LogOut size={16}/> Keluar</button></div>
  <section className="mt-6 flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.05] p-5"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-violet-500/20 text-violet-200"><UserRound/></span><div><b>{name}</b><p className="text-sm text-slate-400">{email}</p></div></section>
  <div className="mt-9 flex items-center gap-3"><PackageCheck className="text-violet-300"/><h2 className="text-xl font-semibold">Riwayat pesanan</h2></div>
  {loading?<p className="mt-5 text-sm text-slate-400">Memuat pesanan…</p>:orders.length===0?<div className="mt-5 rounded-2xl border border-dashed border-white/15 p-8 text-center text-slate-400"><p>Belum ada pesanan.</p><Link href="/#catalog" className="mt-3 inline-block text-violet-300 underline">Jelajahi katalog</Link></div>:<div className="mt-5 space-y-3">{orders.map(o=><article key={o.id} className="rounded-2xl border border-white/10 bg-white/[0.04] p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><b>{o.order_number}</b><p className="mt-1 text-xs text-slate-500">{new Date(o.created_at).toLocaleString("id-ID")}</p></div><span className={"rounded-full px-3 py-1 text-xs font-semibold "+(o.status==="paid"||o.status==="completed"?"bg-emerald-400/10 text-emerald-300":"bg-amber-400/10 text-amber-200")}>{o.status.replaceAll("_"," ")}</span></div><div className="mt-4 flex justify-between border-t border-white/10 pt-3 text-sm"><span className="text-slate-400">Total pesanan</span><b>{money(Number(o.grand_total))}</b></div></article>)}</div>}
 </div></main>;
}
