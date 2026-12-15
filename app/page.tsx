"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight, ArrowUpRight, BadgeCheck, Check, ChevronDown, ChevronRight,
  Clock3, Headphones, Menu, Search, ShieldCheck, ShoppingBag, Sparkles,
  Star, Zap, X
} from "lucide-react";

type Product = {
  id: number; name: string; category: string; description: string;
  price: number; oldPrice?: number; period: string; rating: string;
  badge?: string; icon: string; tone: string; popular?: boolean;
};

const products: Product[] = [
  { id: 1, name: "YouTube Premium", category: "Entertainment", description: "Nikmati video tanpa iklan dan putar di latar belakang.", price: 25900, oldPrice: 39900, period: "1 bulan", rating: "4.9", badge: "Best seller", icon: "▶", tone: "red", popular: true },
  { id: 2, name: "Spotify Premium", category: "Entertainment", description: "Musik tanpa batas, bebas iklan, dan kualitas audio tinggi.", price: 21900, oldPrice: 29900, period: "1 bulan", rating: "4.9", badge: "Populer", icon: "◉", tone: "green", popular: true },
  { id: 3, name: "Canva Pro", category: "Productivity", description: "Bebaskan kreativitas dengan fitur desain premium.", price: 29900, period: "1 bulan", rating: "4.8", icon: "C", tone: "blue" },
  { id: 4, name: "CapCut Pro", category: "Creativity", description: "Tools editing profesional untuk setiap cerita.", price: 34900, oldPrice: 49900, period: "1 bulan", rating: "4.9", icon: "✂", tone: "dark" },
  { id: 5, name: "Microsoft 365", category: "Productivity", description: "Aplikasi produktivitas untuk kerja dan belajar.", price: 49900, period: "1 bulan", rating: "4.7", icon: "▦", tone: "orange" },
  { id: 6, name: "ChatGPT Plus", category: "AI & Tools", description: "Tingkatkan produktivitas dengan AI lebih canggih.", price: 75000, period: "1 bulan", rating: "4.9", icon: "✳", tone: "mint" },
  { id: 7, name: "Viu Premium", category: "Entertainment", description: "Drama dan film favorit dalam kualitas terbaik.", price: 15900, period: "1 bulan", rating: "4.8", icon: "V", tone: "yellow" },
  { id: 8, name: "Cloud Storage", category: "Productivity", description: "Ruang ekstra untuk file penting dan kenangan.", price: 19900, period: "1 bulan", rating: "4.7", icon: "☁", tone: "purple" },
];

const categories = ["Semua", "Entertainment", "Productivity", "Creativity", "AI & Tools"];
const money = (n: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);

export default function Home() {
  const [activeCategory, setActiveCategory] = useState("Semua");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<Product[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [notice, setNotice] = useState("");

  const filtered = useMemo(() => products.filter((p) =>
    (activeCategory === "Semua" || p.category === activeCategory) &&
    (p.name.toLowerCase().includes(search.toLowerCase()) || p.description.toLowerCase().includes(search.toLowerCase()))
  ), [activeCategory, search]);

  const addToCart = (product: Product) => {
    setCart((current) => [...current, product]);
    setNotice(product.name + " ditambahkan ke keranjang");
    window.setTimeout(() => setNotice(""), 2400);
  };

  const total = cart.reduce((sum, p) => sum + p.price, 0);

  return (
    <main>
      <div className="announcement"><Sparkles size={13} /> Temukan cara baru menikmati dunia digital <span>·</span> <a href="#catalog">Jelajahi koleksi <ArrowUpRight size={12} /></a></div>
      <header className="site-header">
        <div className="nav-wrap">
          <a className="brand" href="#"><span className="brand-mark">a<span>.</span></span><span className="brand-name">ayu<span>apps</span><small>PREMIUM DIGITAL STORE</small></span></a>
          <nav className={mobileMenu ? "nav-links open" : "nav-links"}>
            <a href="#catalog" onClick={() => setMobileMenu(false)}>Jelajahi</a>
            <a href="#benefits" onClick={() => setMobileMenu(false)}>Kenapa AyuApps</a>
            <a href="#how" onClick={() => setMobileMenu(false)}>Cara belanja</a>
          </nav>
          <div className="nav-actions">
            <button className="icon-button search-toggle" aria-label="Fokus pencarian" onClick={() => document.getElementById("search-input")?.focus()}><Search size={18} /></button>
            <button className="cart-button" onClick={() => setCartOpen(true)}><ShoppingBag size={17} /><span>Keranjang</span><b>{cart.length}</b></button>
            <button className="mobile-toggle" aria-label="Buka menu" onClick={() => setMobileMenu(!mobileMenu)}>{mobileMenu ? <X /> : <Menu />}</button>
          </div>
        </div>
      </header>

      <section className="hero">
        <div className="hero-glow glow-one" /><div className="hero-glow glow-two" />
        <div className="hero-content">
          <div className="eyebrow"><span className="eyebrow-dot" /> YOUR PREMIUM DIGITAL STORE</div>
          <h1>Your digital life,<br /><span>upgraded.</span></h1>
          <p className="hero-copy">Akses aplikasi dan layanan digital premium favoritmu. Lebih praktis, lebih nyaman, dan selalu siap menemani aktivitasmu.</p>
          <div className="hero-actions"><a className="primary-button" href="#catalog">Temukan favoritmu <ArrowRight size={17} /></a><a className="text-button" href="#how">Cara kerja AyuApps <ChevronRight size={16} /></a></div>
          <div className="hero-proof"><div className="avatar-stack"><i>A</i><i>Y</i><i>U</i><i>+</i></div><span>Pengalaman digital yang lebih simpel</span><span className="proof-stars"><Star size={13} fill="currentColor" /> 4.9/5</span></div>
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
        <div><span className="trust-icon"><ShieldCheck size={19} /></span><span><b>Transaksi nyaman</b><small>Alur pembelian praktis</small></span></div>
        <div><span className="trust-icon"><Zap size={19} /></span><span><b>Proses praktis</b><small>Informasi pesanan jelas</small></span></div>
        <div><span className="trust-icon"><BadgeCheck size={19} /></span><span><b>Produk terkurasi</b><small>Pilihan digital berkualitas</small></span></div>
        <div><span className="trust-icon"><Headphones size={19} /></span><span><b>Siap membantu</b><small>Dukungan pelanggan</small></span></div>
      </section>

      <section className="catalog-section" id="catalog">
        <div className="section-heading"><div><div className="eyebrow dark-eyebrow">THE COLLECTION</div><h2>Upgrade starts <span>here.</span></h2><p>Pilihan layanan digital untuk hal-hal yang kamu sukai.</p></div><a className="view-all" href="#catalog">Lihat koleksi <ArrowUpRight size={16} /></a></div>
        <div className="catalog-toolbar"><div className="category-list">{categories.map((cat) => <button key={cat} className={activeCategory === cat ? "category-chip active" : "category-chip"} onClick={() => setActiveCategory(cat)}>{cat}</button>)}</div><label className="search-box"><Search size={17} /><input id="search-input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari aplikasi..." /><kbd>⌘ K</kbd></label></div>
        <div className="product-grid">
          {filtered.map((p) => <article className="product-card" key={p.id}>
            <div className="product-visual"><div className={"product-logo " + p.tone}>{p.icon}</div>{p.badge && <span className="product-badge">{p.badge}</span>}<button className="quick-add" aria-label={"Tambah " + p.name} onClick={() => addToCart(p)}><ArrowUpRight size={18} /></button></div>
            <div className="product-info"><div className="product-meta"><span>{p.category}</span><span className="rating"><Star size={12} fill="currentColor" /> {p.rating}</span></div><h3>{p.name}</h3><p>{p.description}</p><div className="product-foot"><div><strong>{money(p.price)}</strong><small> / {p.period}</small>{p.oldPrice && <del>{money(p.oldPrice)}</del>}</div><button className="add-button" onClick={() => addToCart(p)}>Tambah <span>+</span></button></div></div>
          </article>)}
          {filtered.length === 0 && <div className="empty-state">Belum ada produk yang cocok. Coba kata kunci lain.</div>}
        </div>
        <p className="demo-note">Katalog dan harga saat ini merupakan contoh tampilan. Ketersediaan, jenis lisensi, dan harga final akan dikonfigurasi melalui dashboard admin.</p>
      </section>

      <section className="feature-section" id="how"><div className="feature-copy"><div className="eyebrow">THE AYUAPPS EXPERIENCE</div><h2>Less hassle.<br /><span>More living.</span></h2><p>Belanja kebutuhan digital seharusnya terasa mudah. Kami merancang pengalaman yang ringkas dari menemukan produk hingga mengelola pesanan.</p><a href="#catalog" className="primary-button">Mulai jelajahi <ArrowRight size={17} /></a></div><div className="steps"><div className="step"><span>01</span><div><h3>Pilih yang kamu butuhkan</h3><p>Jelajahi koleksi dan temukan layanan yang sesuai.</p></div><ChevronRight /></div><div className="step"><span>02</span><div><h3>Checkout dengan mudah</h3><p>Periksa detail pesanan sebelum melanjutkan pembayaran.</p></div><ChevronRight /></div><div className="step"><span>03</span><div><h3>Nikmati pengalaman premium</h3><p>Pantau status pesanan dan detail akses dari akunmu.</p></div><ChevronRight /></div></div></section>

      <section className="closing-cta"><div className="cta-orb" /><div className="eyebrow">MAKE EVERY CLICK COUNT</div><h2>Ready to upgrade<br />your digital life?</h2><a href="#catalog" className="light-button">Explore AyuApps <ArrowRight size={17} /></a><span className="cta-caption">YOUR DIGITAL LIFE, UPGRADED.</span></section>

      <footer className="footer"><div className="footer-main"><a className="brand footer-brand" href="#"><span className="brand-mark">a<span>.</span></span><span className="brand-name">ayu<span>apps</span><small>PREMIUM DIGITAL STORE</small></span></a><p>Small upgrades. Better everyday.</p><div className="footer-links"><a href="#catalog">Katalog</a><a href="#benefits">Tentang</a><a href="#how">Bantuan</a><a href="mailto:hello@ayuapps.id">Kontak</a></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} AyuApps. All rights reserved.</span><span>Developed by <b>Carlo Tech</b></span></div></footer>

      {notice && <div className="toast"><Check size={16} />{notice}</div>}
      {cartOpen && <div className="drawer-backdrop" onClick={() => setCartOpen(false)}><aside className="cart-drawer" onClick={(e) => e.stopPropagation()}><div className="drawer-head"><div><small>YOUR SELECTION</small><h2>Keranjang <span>({cart.length})</span></h2></div><button className="icon-button" onClick={() => setCartOpen(false)} aria-label="Tutup"><X /></button></div>{cart.length === 0 ? <div className="cart-empty"><ShoppingBag size={32} /><h3>Belum ada pilihan</h3><p>Produk yang kamu tambahkan akan muncul di sini.</p><button className="primary-button" onClick={() => setCartOpen(false)}>Jelajahi produk</button></div> : <><div className="cart-items">{cart.map((p, i) => <div className="cart-item" key={p.id + "-" + i}><div className={"mini-logo " + p.tone}>{p.icon}</div><div className="cart-item-copy"><b>{p.name}</b><small>{p.period}</small><strong>{money(p.price)}</strong></div><button className="remove-item" onClick={() => setCart((items) => items.filter((_, index) => index !== i))} aria-label="Hapus item"><X size={16} /></button></div>)}</div><div className="cart-total"><span>Subtotal</span><b>{money(total)}</b></div><button className="checkout-button" onClick={() => setNotice("Checkout akan tersedia setelah pembayaran terintegrasi.")}>Lanjut ke checkout <ArrowRight size={17} /></button><p className="checkout-hint"><ShieldCheck size={14} /> Checkout demo — pembayaran belum diaktifkan.</p></>}</aside></div>}
    </main>
  );
}