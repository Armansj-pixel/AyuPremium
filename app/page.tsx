"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight, ArrowUpRight, BadgeCheck, Check, ChevronRight, Headphones,
  Menu, Search, ShieldCheck, ShoppingBag, Sparkles, Star, Zap, X
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Product = {
  id: string; name: string; slug: string; category_id: string | null;
  short_description: string | null; description: string | null;
  price: number; compare_at_price: number | null; validity_days: number | null;
  license_type: string; delivery_method: string; is_featured: boolean;
  categories?: { name: string } | null;
};
type CartLine = { product: Product; quantity: number };
const money = (n: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);

export default function Home() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<{id:string;name:string}[]>([]);
  const [activeCategory, setActiveCategory] = useState("Semua");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      const [productResult, categoryResult] = await Promise.all([
        supabase.from("products").select("id,name,slug,category_id,short_description,description,price,compare_at_price,validity_days,license_type,delivery_method,is_featured,categories(name)").eq("is_active", true).order("sort_order").order("name"),
        supabase.from("categories").select("id,name").eq("is_active", true).order("sort_order"),
      ]);
      if (!alive) return;
      if (productResult.error) setLoadError("Katalog belum dapat dimuat. Silakan coba beberapa saat lagi.");
      else setProducts((productResult.data ?? []) as unknown as Product[]);
      if (!categoryResult.error) setCategories(categoryResult.data ?? []);
      setLoading(false);
    })();
    return () => { alive = false; };
  }, [supabase]);

  const filtered = useMemo(() => products.filter((p) => {
    const category = p.categories?.name ?? "Lainnya";
    return (activeCategory === "Semua" || category === activeCategory) &&
      (p.name.toLowerCase().includes(search.toLowerCase()) || (p.short_description ?? p.description ?? "").toLowerCase().includes(search.toLowerCase()));
  }), [products, activeCategory, search]);

  const addToCart = (product: Product) => {
    setCart((current) => {
      const found = current.find((line) => line.product.id === product.id);
      return found
        ? current.map((line) => line.product.id === product.id ? { ...line, quantity: line.quantity + 1 } : line)
        : [...current, { product, quantity: 1 }];
    });
    setNotice(product.name + " ditambahkan ke keranjang");
    window.setTimeout(() => setNotice(""), 2400);
  };
  const total = cart.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
  const count = cart.reduce((sum, line) => sum + line.quantity, 0);
  const proceed = async () => {
    sessionStorage.setItem("ayuapps_cart", JSON.stringify(cart.map((line) => ({ product_id: line.product.id, quantity: line.quantity }))));
    const { data } = await supabase.auth.getUser();
    setCartOpen(false);
    router.push(data.user ? "/checkout" : "/login?next=/checkout");
  };

  return (
    <main>
      <div className="announcement"><Sparkles size={13} /> Temukan cara baru menikmati dunia digital <span>·</span> <a href="#catalog">Jelajahi koleksi <ArrowUpRight size={12} /></a></div>
      <header className="site-header"><div className="nav-wrap">
        <a className="brand" href="#"><span className="brand-mark">a<span>.</span></span><span className="brand-name">ayu<span>apps</span><small>PREMIUM DIGITAL STORE</small></span></a>
        <nav className={mobileMenu ? "nav-links open" : "nav-links"}>
          <a href="#catalog" onClick={() => setMobileMenu(false)}>Jelajahi</a><a href="#benefits" onClick={() => setMobileMenu(false)}>Kenapa AyuApps</a><a href="#how" onClick={() => setMobileMenu(false)}>Cara belanja</a>
        </nav>
        <div className="nav-actions">
          <button className="icon-button search-toggle" aria-label="Fokus pencarian" onClick={() => document.getElementById("search-input")?.focus()}><Search size={18} /></button>
          <button className="cart-button" onClick={() => setCartOpen(true)}><ShoppingBag size={17} /><span>Keranjang</span><b>{count}</b></button>
          <button className="cart-button" onClick={() => router.push("/account")}><span>Akun</span></button>
          <button className="mobile-toggle" aria-label="Buka menu" onClick={() => setMobileMenu(!mobileMenu)}>{mobileMenu ? <X /> : <Menu />}</button>
        </div>
      </div></header>

      <section className="hero">
        <div className="hero-glow glow-one" /><div className="hero-glow glow-two" />
        <div className="hero-content">
          <div className="eyebrow"><span className="eyebrow-dot" /> YOUR PREMIUM DIGITAL STORE</div>
          <h1>Your digital life,<br /><span>upgraded.</span></h1>
          <p className="hero-copy">Akses aplikasi dan layanan digital premium favoritmu. Lebih praktis, lebih nyaman, dan selalu siap menemani aktivitasmu.</p>
          <div className="hero-actions"><a className="primary-button" href="#catalog">Temukan favoritmu <ArrowRight size={17} /></a><a className="text-button" href="#how">Cara kerja AyuApps <ChevronRight size={16} /></a></div>
          <div className="hero-proof"><div className="avatar-stack"><i>A</i><i>Y</i><i>U</i><i>+</i></div><span>Pengalaman digital yang lebih simpel</span><span className="proof-stars"><Star size={13} fill="currentColor" /> Premium digital store</span></div>
        </div>
        <div className="hero-art" aria-label="Ilustrasi aplikasi digital premium">
          <div className="orbit orbit-a" /><div className="orbit orbit-b" />
          <div className="float-card float-top"><span className="float-icon purple">✳</span><span><b>Premium access</b><small>More possibilities</small></span><BadgeCheck size={18} className="verified" /></div>
          <div className="app-tile tile-main"><div className="tile-shine" /><span className="tile-symbol">a<span>.</span></span><small>YOUR DIGITAL WORLD</small></div>
          <div className="app-tile tile-side tile-spotify">◉</div><div className="app-tile tile-side tile-play">▶</div><div className="app-tile tile-side tile-cloud">☁</div>
          <div className="float-card float-bottom"><span className="secure-icon"><ShieldCheck size={19} /></span><span><b>Simple & secure</b><small>Shopping made easy</small></span></div>
          <div className="spark spark-one">✦</div><div className="spark spark-two">✧</div>
        </div>
        <div className="hero-bottom-note"><span>01 / 03</span><div /><span>UPGRADE YOUR EVERYDAY</span></div>
      </section>

      <section className="trust-strip" id="benefits">
        <div><span className="trust-icon"><ShieldCheck size={19} /></span><span><b>Transaksi nyaman</b><small>QRIS DANA</small></span></div>
        <div><span className="trust-icon"><Zap size={19} /></span><span><b>Proses praktis</b><small>Status pesanan tercatat</small></span></div>
        <div><span className="trust-icon"><BadgeCheck size={19} /></span><span><b>Produk terkurasi</b><small>Informasi lisensi jelas</small></span></div>
        <div><span className="trust-icon"><Headphones size={19} /></span><span><b>Siap membantu</b><small>Dukungan pelanggan</small></span></div>
      </section>

      <section className="catalog-section" id="catalog">
        <div className="section-heading"><div><div className="eyebrow dark-eyebrow">THE COLLECTION</div><h2>Upgrade starts <span>here.</span></h2><p>Pilihan layanan digital untuk hal-hal yang kamu sukai.</p></div><a className="view-all" href="#catalog">Lihat koleksi <ArrowUpRight size={16} /></a></div>
        <div className="catalog-toolbar">
          <div className="category-list">
            {["Semua", ...categories.map((c) => c.name)].map((cat) => <button key={cat} className={activeCategory === cat ? "category-chip active" : "category-chip"} onClick={() => setActiveCategory(cat)}>{cat}</button>)}
          </div>
          <label className="search-box"><Search size={17} /><input id="search-input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari aplikasi..." /><kbd>⌘ K</kbd></label>
        </div>
        {loading ? <div className="empty-state">Memuat katalog AyuApps…</div> : loadError ? <div className="empty-state">{loadError}</div> : <div className="product-grid">
          {filtered.map((p) => <article className="product-card" key={p.id}>
            <div className="product-visual"><div className="product-logo purple">{p.name.slice(0,1).toUpperCase()}</div>{p.is_featured && <span className="product-badge">Featured</span>}<button className="quick-add" aria-label={"Tambah " + p.name} onClick={() => addToCart(p)}><ArrowUpRight size={18} /></button></div>
            <div className="product-info"><div className="product-meta"><span>{p.categories?.name ?? "Digital"}</span><span className="rating"><BadgeCheck size={12} /> Resmi</span></div><h3>{p.name}</h3><p>{p.short_description ?? p.description ?? "Layanan digital premium."}</p><div className="product-foot"><div><strong>{money(p.price)}</strong><small>{p.validity_days ? " / " + p.validity_days + " hari" : ""}</small>{p.compare_at_price && <del>{money(p.compare_at_price)}</del>}</div><button className="add-button" onClick={() => addToCart(p)}>Tambah <span>+</span></button></div></div>
          </article>)}
          {filtered.length === 0 && <div className="empty-state">{products.length === 0 ? "Katalog sedang disiapkan. Produk berlisensi akan segera ditambahkan." : "Belum ada produk yang cocok. Coba kata kunci lain."}</div>}
        </div>}
      </section>

      <section className="feature-section" id="how"><div className="feature-copy"><div className="eyebrow">THE AYUAPPS EXPERIENCE</div><h2>Less hassle.<br /><span>More living.</span></h2><p>Belanja kebutuhan digital seharusnya terasa mudah. Kami merancang pengalaman yang ringkas dari menemukan produk hingga mengelola pesanan.</p><a href="#catalog" className="primary-button">Mulai jelajahi <ArrowRight size={17} /></a></div><div className="steps"><div className="step"><span>01</span><div><h3>Pilih yang kamu butuhkan</h3><p>Jelajahi koleksi dan temukan layanan yang sesuai.</p></div><ChevronRight /></div><div className="step"><span>02</span><div><h3>Checkout dengan QRIS DANA</h3><p>Scan QRIS dan bayar sesuai nominal unik pesanan.</p></div><ChevronRight /></div><div className="step"><span>03</span><div><h3>Pantau pesananmu</h3><p>Status pembayaran dan detail pesanan tersedia di akunmu.</p></div><ChevronRight /></div></div></section>
      <section className="closing-cta"><div className="cta-orb" /><div className="eyebrow">MAKE EVERY CLICK COUNT</div><h2>Ready to upgrade<br />your digital life?</h2><a href="#catalog" className="light-button">Explore AyuApps <ArrowRight size={17} /></a><span className="cta-caption">YOUR DIGITAL LIFE, UPGRADED.</span></section>
      <footer className="footer"><div className="footer-main"><a className="brand footer-brand" href="#"><span className="brand-mark">a<span>.</span></span><span className="brand-name">ayu<span>apps</span><small>PREMIUM DIGITAL STORE</small></span></a><p>Small upgrades. Better everyday.</p><div className="footer-links"><a href="#catalog">Katalog</a><a href="#benefits">Tentang</a><a href="#how">Bantuan</a><a href="mailto:hello@ayuapps.id">Kontak</a></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} AyuApps. All rights reserved.</span><span>Developed by <b>Carlo Tech</b></span></div></footer>
      {notice && <div className="toast"><Check size={16} />{notice}</div>}
      {cartOpen && <div className="drawer-backdrop" onClick={() => setCartOpen(false)}><aside className="cart-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-head"><div><small>YOUR SELECTION</small><h2>Keranjang <span>({count})</span></h2></div><button className="icon-button" onClick={() => setCartOpen(false)} aria-label="Tutup"><X /></button></div>
        {cart.length === 0 ? <div className="cart-empty"><ShoppingBag size={32} /><h3>Belum ada pilihan</h3><p>Produk yang kamu tambahkan akan muncul di sini.</p><button className="primary-button" onClick={() => setCartOpen(false)}>Jelajahi produk</button></div> : <>
          <div className="cart-items">{cart.map((line) => <div className="cart-item" key={line.product.id}><div className="mini-logo purple">{line.product.name.slice(0,1)}</div><div className="cart-item-copy"><b>{line.product.name}</b><small>{line.quantity} × {line.product.validity_days ? line.product.validity_days + " hari" : "Lisensi digital"}</small><strong>{money(line.product.price * line.quantity)}</strong></div><button className="remove-item" onClick={() => setCart((items) => items.filter((x) => x.product.id !== line.product.id))} aria-label="Hapus item"><X size={16} /></button></div>)}</div>
          <div className="cart-total"><span>Subtotal</span><b>{money(total)}</b></div><button className="checkout-button" onClick={proceed}>Lanjut ke checkout <ArrowRight size={17} /></button><p className="checkout-hint"><ShieldCheck size={14} /> Pembayaran QRIS DANA · nominal unik</p>
        </>}
      </aside></div>}
    </main>
  );
}
