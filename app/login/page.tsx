"use client";

import { type FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const supabase = createClient();
  const router = useRouter();
  const [mode,setMode] = useState<"login"|"signup">("login");
  const [name,setName] = useState("");
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [phone,setPhone] = useState("");
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState("");
  const [error,setError] = useState("");
  const submit = async (e:FormEvent) => {
    e.preventDefault(); setBusy(true); setError(""); setMessage("");
    try {
      if(mode==="signup") {
        const {data,error} = await supabase.auth.signUp({email,password,options:{data:{full_name:name,phone}}});
        if(error) throw error;
        if(data.session) router.push("/account");
        else setMessage("Akun berhasil dibuat. Periksa email untuk konfirmasi sebelum masuk.");
      } else {
        const {error} = await supabase.auth.signInWithPassword({email,password});
        if(error) throw error;
        const next = new URLSearchParams(window.location.search).get("next") || "/account";
        router.push(next.startsWith("/") ? next : "/account");
        router.refresh();
      }
    } catch(err) { setError(err instanceof Error ? err.message : "Tidak dapat memproses akun."); }
    finally { setBusy(false); }
  };
  return <main className="min-h-screen bg-[#080a14] px-5 py-10 text-white">
    <div className="mx-auto max-w-md">
      <Link href="/" className="mb-10 inline-flex items-center gap-3 text-xl font-bold tracking-tight"> <span className="grid h-11 w-11 place-items-center rounded-2xl bg-violet-500 text-2xl">a.</span> ayuapps</Link>
      <section className="rounded-3xl border border-white/10 bg-white/[0.06] p-7 shadow-2xl backdrop-blur-xl sm:p-9">
        <p className="text-xs font-semibold uppercase tracking-[.25em] text-violet-300">AyuApps account</p>
        <h1 className="mt-3 text-3xl font-semibold">{mode==="login"?"Selamat datang kembali":"Buat akun AyuApps"}</h1>
        <p className="mt-2 text-sm text-slate-400">{mode==="login"?"Masuk untuk melanjutkan pesanan dan melihat riwayat transaksi.":"Daftar untuk mulai berbelanja layanan digital."}</p>
        <div className="mt-7 grid grid-cols-2 rounded-xl bg-black/25 p-1 text-sm">
          <button onClick={()=>setMode("login")} className={mode==="login"?"rounded-lg bg-violet-500 py-2 font-semibold":"py-2 text-slate-400"}>Masuk</button>
          <button onClick={()=>setMode("signup")} className={mode==="signup"?"rounded-lg bg-violet-500 py-2 font-semibold":"py-2 text-slate-400"}>Daftar</button>
        </div>
        <form onSubmit={submit} className="mt-6 space-y-4">
          {mode==="signup" && <><label className="block text-sm text-slate-300">Nama lengkap<input required value={name} onChange={e=>setName(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none focus:border-violet-400" placeholder="Nama kamu"/></label><label className="block text-sm text-slate-300">Nomor WhatsApp<input value={phone} onChange={e=>setPhone(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none focus:border-violet-400" placeholder="08xxxxxxxxxx"/></label></>}
          <label className="block text-sm text-slate-300">Email<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none focus:border-violet-400" placeholder="nama@email.com"/></label>
          <label className="block text-sm text-slate-300">Password<input type="password" minLength={8} required value={password} onChange={e=>setPassword(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none focus:border-violet-400" placeholder="Minimal 8 karakter"/></label>
          {error && <p className="rounded-xl bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}
          {message && <p className="rounded-xl bg-emerald-500/10 p-3 text-sm text-emerald-300">{message}</p>}
          <button disabled={busy} className="w-full rounded-xl bg-violet-500 py-3.5 font-semibold transition hover:bg-violet-400 disabled:opacity-50">{busy?"Memproses…":mode==="login"?"Masuk ke AyuApps":"Buat akun"}</button>
        </form>
        <p className="mt-6 text-center text-xs text-slate-500">Dengan melanjutkan, kamu menyetujui ketentuan penggunaan AyuApps.</p>
      </section>
      <p className="mt-6 text-center text-xs text-slate-500">Your Digital Life, Upgraded. · Developed by Carlo Tech</p>
    </div>
  </main>;
}
