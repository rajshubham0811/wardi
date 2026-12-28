import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useMutation } from "@tanstack/react-query";
import { api } from "./api";

/* Prototype 01 boards supplied by Shubham (workspace/wardi-assets/).
   Panels cropped from the boards; the full boards themselves are sealed
   pre-launch and never rendered — only sneaks and clues surface.
   Brand logo: supplied WARDI lockup (wardi-brand-logo.jpg), cropped clean
   of its font note; see assets/wardi-logo.png. */
import teeMain from "./assets/tee-main.webp";
import teeSneakMark from "./assets/tee-sneak-mark-v3.webp";
import teeSneakName from "./assets/tee-sneak-name-v3.webp";
import teeSneakSeam from "./assets/tee-sneak-seam-v3.webp";
import teeLogo from "./assets/tee-logo.webp";
import teeSeams from "./assets/tee-seams.webp";
import joggerMain from "./assets/jogger-main.webp";
import joggerAction from "./assets/jogger-action.webp";
import joggerDrawcord from "./assets/jogger-drawcord.webp";
import joggerZip from "./assets/jogger-zip.webp";
import joggerWlogo from "./assets/jogger-wlogo.webp";
import capEmbroidery from "./assets/cap-embroidery.webp";
import capClasp from "./assets/cap-clasp.webp";
import wardiLogo from "./assets/wardi-logo.png";

import { PRODUCTS, ALL_PRODUCTS, STANDARD, CATEGORIES, FUTURE, type Product } from "./catalog";
import { Standard001 } from "./standard001";

type BagItem = { productId: string; size: string; colour: string; qty: number };
type View = { kind: "home" } | { kind: "shop"; category?: string } | { kind: "product"; id: string }
  | { kind: "standard" } | { kind: "philosophy" } | { kind: "checkout" } | { kind: "account" } | { kind: "info"; page: string }
  | { kind: "notfound"; path: string };

/* Hash routing so every view is deep-linkable and survives refresh on both
   the live site and the Space; plain paths (/shop, /product/...) are also
   parsed on first load and served by the SPA rewrite. */
function parseRoute(raw: string): View {
  const [pathPart, queryPart] = raw.replace(/^#/, "").split("?");
  const parts = (pathPart ?? "/").split("/").filter(Boolean).map(decodeURIComponent);
  const q = new URLSearchParams(queryPart ?? "");
  if (parts.length === 0) return { kind: "home" };
  if (parts[0] === "shop" && parts.length === 1) {
    const c = q.get("category");
    return { kind: "shop", category: c && CATEGORIES.includes(c) ? c : "All" };
  }
  if (parts[0] === "product" && parts.length === 2 && PRODUCTS.some((x) => x.id === parts[1])) return { kind: "product", id: parts[1]! };
  if (parts[0] === "standard-001" && parts.length === 1) return { kind: "standard" };
  if (parts[0] === "philosophy" && parts.length === 1) return { kind: "philosophy" };
  if (parts[0] === "checkout" && parts.length === 1) return { kind: "checkout" };
  if (parts[0] === "account" && parts.length === 1) return { kind: "account" };
  if (parts[0] === "info" && parts.length === 2) return { kind: "info", page: parts[1]! };
  return { kind: "notfound", path: raw };
}
function routeFor(v: View): string {
  switch (v.kind) {
    case "home": return "#/";
    case "shop": return v.category && v.category !== "All" ? `#/shop?category=${encodeURIComponent(v.category)}` : "#/shop";
    case "product": return `#/product/${v.id}`;
    case "standard": return "#/standard-001";
    case "philosophy": return "#/philosophy";
    case "checkout": return "#/checkout";
    case "account": return "#/account";
    case "info": return `#/info/${v.page}`;
    case "notfound": return v.path.startsWith("#") ? v.path : `#${v.path}`;
  }
}
function initialView(): View {
  if (typeof window === "undefined") return { kind: "home" };
  if (window.location.hash.startsWith("#/")) return parseRoute(window.location.hash);
  if (window.location.pathname !== "/") return parseRoute(window.location.pathname + window.location.search);
  return { kind: "home" };
}

function load<T>(key: string, fallback: T): T {
  try { const v = localStorage.getItem(key); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; }
}

/* ---------- brand logo & icons ---------- */
/** The WARDI brand logo — supplied white-on-black lockup (bold WARDI
    wordmark, "EARNED, NOT GIVEN." beneath), cropped clean of the source
    image's font note with the black keyed transparent so it sits
    seamlessly on the site's black surfaces. */
const Logo = ({ className = "", alt = "" }: { className?: string; alt?: string }) => (
  <img src={wardiLogo} alt={alt} aria-hidden={alt ? undefined : true} className={className} />
);
const I = ({ d, label }: { d: string; label?: string }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="square" aria-hidden={!label} role={label ? "img" : undefined} aria-label={label}><path d={d} /></svg>
);
const IconSearch = () => <I d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm10 17-4.35-4.35" />;
const IconBag = () => <I d="M5 8h14l-1 13H6L5 8Zm4 0V6a3 3 0 0 1 6 0v2" />;
const IconHeart = ({ filled }: { filled?: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M12 20.5 4.7 13a4.6 4.6 0 0 1 6.5-6.5l.8.8.8-.8A4.6 4.6 0 0 1 19.3 13L12 20.5Z" /></svg>
);
const IconUser = () => <I d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 9c1-4 3.5-6 7-6s6 2 7 6" />;
const IconMenu = () => <I d="M3 6h18M3 12h18M3 18h12" />;
const IconX = () => <I d="M5 5l14 14M19 5L5 19" />;
const IconArrow = () => <I d="M4 12h15m-6-7 7 7-7 7" />;

const btnPrimary = "bg-[var(--bone)] text-[var(--ink)] font-semibold tracking-[0.18em] text-[13px] px-7 py-4 inline-flex items-center justify-center gap-3 hover:bg-white transition-colors";
const btnGhost = "border border-[var(--border)] text-[var(--text)] font-semibold tracking-[0.18em] text-[13px] px-7 py-4 inline-flex items-center justify-center gap-3 hover:border-[var(--silver)] transition-colors";

export function App() {
  const [view, setView] = useState<View>(initialView);
  const [bag, setBag] = useState<BagItem[]>(() =>
    load<BagItem[]>("wardi-bag", []).filter((i) => {
      const p = ALL_PRODUCTS.find((x) => x.id === i.productId);
      return !!p && p.sizes.includes(i.size) && p.colours.some((c) => c.name === i.colour)
        && Number.isFinite(i.qty) && i.qty >= 1 && i.qty <= 99;
    }).map((i) => ({ ...i, qty: Math.floor(i.qty) })));
  const [wishlist, setWishlist] = useState<string[]>(() =>
    load<string[]>("wardi-wishlist", []).filter((id) => ALL_PRODUCTS.some((p) => p.id === id)));
  const [bagOpen, setBagOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [quick, setQuick] = useState<Product | null>(null);
  const [toast, setToast] = useState("");
  useEffect(() => { localStorage.setItem("wardi-bag", JSON.stringify(bag)); }, [bag]);
  useEffect(() => { localStorage.setItem("wardi-wishlist", JSON.stringify(wishlist)); }, [wishlist]);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [view]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(""), 3200); return () => clearTimeout(t); }, [toast]);

  const bagCount = bag.reduce((n, i) => n + i.qty, 0);
  const go = (v: View) => {
    setView(v); setMenuOpen(false); setSearchOpen(false);
    const route = routeFor(v);
    if (window.location.hash !== route) window.history.pushState(null, "", route);
  };
  useEffect(() => {
    const onNav = () => setView(initialView());
    window.addEventListener("popstate", onNav);
    window.addEventListener("hashchange", onNav);
    return () => { window.removeEventListener("popstate", onNav); window.removeEventListener("hashchange", onNav); };
  }, []);
  useEffect(() => {
    const titles: Record<View["kind"], string> = {
      home: "WARDI — Earned, Not Given | Premium Performance-Lifestyle Apparel",
      shop: "Shop Prototype 01 — WARDI", product: "Prototype 01 — WARDI",
      standard: "WARDI THE STANDARD 001 | Exclusive Performance Compression Tee", philosophy: "Our Philosophy — WARDI", checkout: "Launch Registration — WARDI",
      account: "Your Standard — WARDI", info: "WARDI", notfound: "Not Found — WARDI",
    };
    document.querySelector('meta[name="description"]')?.setAttribute("content", view.kind === "standard"
      ? "Discover THE STANDARD 001 by WARDI. A premium performance compression tee combining anatomical construction, technical precision and contemporary athletic design."
      : "WARDI — premium performance-lifestyle apparel. Earned, not given. Prototype 01 pre-launch: compression tee, baggy jogger, cap.");
    document.title = view.kind === "product"
      ? `${PRODUCTS.find((x) => x.id === view.id)?.name ?? "Prototype 01"} — WARDI`
      : titles[view.kind];
  }, [view]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenuOpen(false); setSearchOpen(false); setBagOpen(false); setQuick(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const addToBag = (p: Product, size: string, colour: string, openDrawer = true) => {
    setBag((b) => {
      const ex = b.find((i) => i.productId === p.id && i.size === size && i.colour === colour);
      return ex ? b.map((i) => (i === ex ? { ...i, qty: i.qty + 1 } : i)) : [...b, { productId: p.id, size, colour, qty: 1 }];
    });
    setQuick(null); if (openDrawer) setBagOpen(true);
  };
  const toggleWish = (id: string) => {
    setWishlist((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id]));
    setToast(wishlist.includes(id) ? "Removed from wishlist." : "Saved to wishlist.");
  };
  const ctx: Ctx = { go, addToBag, toggleWish, wishlist, setQuick, setToast };

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[var(--bg)] text-[var(--text)]">
      <div className="border-b border-[var(--border)] text-center text-[10px] sm:text-[11px] font-semibold tracking-[0.32em] py-2.5 px-3 pt-safe text-[var(--silver)]">
        PROTOTYPE 01 — PRE-LAUNCH · DISCIPLINE. DOMINANCE. PURPOSE.
      </div>
      <header className="sticky top-0 left-0 right-0 z-40 w-full bg-[var(--bg)] border-b border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-3">
          <button className="lg:hidden p-2 -ml-2" aria-label="Open menu" onClick={() => setMenuOpen(true)}><IconMenu /></button>
          <button onClick={() => go({ kind: "home" })} aria-label="WARDI — Earned, not given. Home" className="py-2 shrink-0">
            <Logo className="h-9 sm:h-11 w-auto" />
          </button>
          <nav className="hidden lg:flex items-center gap-8 ml-10 text-[11px] font-semibold tracking-[0.26em] text-[var(--dim)]" aria-label="Primary">
            <button onClick={() => go({ kind: "shop" })} className="hover:text-[var(--text)] py-2">SHOP</button>
            <button onClick={() => go({ kind: "shop", category: "Compression Wear" })} className="hover:text-[var(--text)] py-2">MEN</button>
            <button onClick={() => go({ kind: "shop", category: "Accessories" })} className="hover:text-[var(--text)] py-2">ACCESSORIES</button>
            <button onClick={() => go({ kind: "standard" })} className="hover:text-[var(--text)] py-2">THE STANDARD 001</button>
            <button onClick={() => go({ kind: "philosophy" })} className="hover:text-[var(--text)] py-2">OUR PHILOSOPHY</button>
          </nav>
          <div className="ml-auto flex items-center gap-1">
            <button className="p-2" aria-label="Search products" onClick={() => setSearchOpen(true)}><IconSearch /></button>
            <button className="p-2" aria-label="Account" onClick={() => go({ kind: "account" })}><IconUser /></button>
            <button className="p-2 relative" aria-label={`Shopping bag, ${bagCount} ${bagCount === 1 ? "item" : "items"}`} onClick={() => setBagOpen(true)}>
              <IconBag />
              {bagCount > 0 && <span className="absolute top-0 right-0 rounded-full bg-[var(--bone)] text-[var(--ink)] text-[9px] leading-none font-bold min-w-[14px] h-[14px] px-[3px] flex items-center justify-center">{bagCount}</span>}
            </button>
          </div>
        </div>
      </header>

      {view.kind === "home" && <Home ctx={ctx} />}
      {view.kind === "shop" && <Shop ctx={ctx} initialCategory={view.category ?? "All"} key={view.category ?? "All"} />}
      {view.kind === "product" && <ProductPage ctx={ctx} id={view.id} key={view.id} />}
      {view.kind === "standard" && <Standard001 addToBag={(size) => addToBag(STANDARD, size, "Obsidian Black")} register={(size) => { addToBag(STANDARD, size, "Obsidian Black", false); go({ kind: "checkout" }); }} wished={wishlist.includes(STANDARD.id)} toggleWish={() => toggleWish(STANDARD.id)} toast={setToast} />}
      {view.kind === "philosophy" && <Philosophy ctx={ctx} />}
      {view.kind === "checkout" && <Checkout bag={bag} go={go} clearBag={() => setBag([])} />}
      {view.kind === "account" && <Account ctx={ctx} />}
      {view.kind === "info" && <InfoPage page={view.page} go={go} />}
      {view.kind === "notfound" && <NotFound go={go} />}

      <Footer go={go} />

      {menuOpen && (
        <Overlay label="Menu" close={() => setMenuOpen(false)}>
          <nav className="flex flex-col" aria-label="Mobile">
            {[["SHOP", { kind: "shop" }], ["MEN", { kind: "shop", category: "Compression Wear" }], ["ACCESSORIES", { kind: "shop", category: "Accessories" }], ["THE STANDARD 001", { kind: "standard" }], ["OUR PHILOSOPHY", { kind: "philosophy" }], ["ACCOUNT", { kind: "account" }]].map(([label, v]) => (
              <button key={label as string} onClick={() => go(v as View)} className="text-left font-cond font-semibold uppercase text-3xl tracking-wide py-4 border-b border-[var(--border)]">{label as string}</button>
            ))}
            <div className="mt-10"><Logo className="w-44 h-auto" alt="WARDI® — Earned, not given." /><p className="label mt-4 text-[var(--dim)]">Be ruthless. Be WARDI.</p></div>
            <p className="text-sm text-[var(--dim)] mt-4">Prototype 01 is pre-launch. Prices announce at launch — join the formation for first access.</p>
          </nav>
        </Overlay>
      )}
      {searchOpen && <SearchOverlay ctx={ctx} close={() => setSearchOpen(false)} />}
      {bagOpen && <BagDrawer bag={bag} setBag={setBag} close={() => setBagOpen(false)} go={(v) => { setBagOpen(false); go(v); }} />}
      {quick && <QuickView p={quick} ctx={ctx} close={() => setQuick(null)} />}
      {toast && <div role="status" className="fixed left-1/2 -translate-x-1/2 bottom-safe-offset-6 z-[70] bg-[var(--bone)] text-[var(--ink)] text-sm font-semibold px-5 py-3 shadow-xl">{toast}</div>}
    </div>
  );
}

type Ctx = {
  go: (v: View) => void;
  addToBag: (p: Product, size: string, colour: string, openDrawer?: boolean) => void;
  toggleWish: (id: string) => void;
  wishlist: string[];
  setQuick: (p: Product | null) => void;
  setToast: (s: string) => void;
};

function Overlay({ label, close, children }: { label: string; close: () => void; children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-[60] bg-[var(--bg)] overflow-y-auto" role="dialog" aria-label={label}>
      <div className="max-w-3xl mx-auto px-5 py-5 pb-safe">
        <div className="flex items-center justify-between mb-6">
          <Logo className="h-8 w-auto" alt="WARDI® — Earned, not given." />
          <button className="p-2" aria-label={`Close ${label.toLowerCase()}`} onClick={close}><IconX /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ---------- home ---------- */
const MACROS: { src: string; label: string; sub: string; alt: string }[] = [
  { src: teeSeams, label: "Flatlock seams", sub: "Compression T-Shirt", alt: "Macro detail of flatlock seams on the compression tee" },
  { src: teeLogo, label: "Premium logo print", sub: "Compression T-Shirt", alt: "Macro detail of the tonal WARDI logo print" },
  { src: joggerDrawcord, label: "Drawcord, metal tips", sub: "Baggy Jogger", alt: "Premium drawcord with metal tips at the jogger waistband" },
  { src: joggerZip, label: "Hidden zip pocket", sub: "Baggy Jogger", alt: "Hidden zip pocket detail on the baggy jogger" },
  { src: capEmbroidery, label: "3D embroidered logo", sub: "WARDI Cap", alt: "Macro detail of the 3D embroidered tonal WARDI logo" },
  { src: capClasp, label: "Metal clasp, W emblem", sub: "WARDI Cap", alt: "Adjustable metal clasp engraved with the W emblem" },
];

function SpecRow({ items }: { items: [string, string][] }) {
  return (
    <dl className="grid grid-cols-2 sm:grid-cols-4 min-w-0 w-full border border-[var(--border)] divide-x divide-[var(--border)]">
      {items.map(([k, v]) => (
        <div key={k} className="px-4 py-3.5 min-w-0">
          <dt className="text-[10px] font-semibold tracking-[0.26em] text-[var(--faint)] uppercase">{k}</dt>
          <dd className="mt-1 text-sm font-semibold tracking-wide break-words">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ---------- teaser hero — the hero piece is withheld, movie-teaser style.
   Only cropped sneaks of WD-001 surface at the right edge, fading
   into black: the sleeve mark, the chest print, the shoulder construction.
   The full garment never appears in the hero. ---------- */
const SNEAKS = [
  { src: teeSneakMark, label: "Sneak 01 — The mark", pos: "72% 58%", alt: "A sneak of the tonal W emblem on the sleeve, emerging from darkness. The full garment is withheld." },
  { src: teeSneakName, label: "Sneak 02 — The name", pos: "58% 50%", alt: "A cropped sneak of the tonal WARDI chest print in near-darkness. The full garment is withheld." },
  { src: teeSneakSeam, label: "Sneak 03 — The construction", pos: "62% 42%", alt: "A sneak of the shoulder seam construction catching a sliver of light. The full garment is withheld." },
];

function scrollToId(id: string) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById(id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
}

function TeaserHero({ ctx }: { ctx: Ctx }) {
  const [frame, setFrame] = useState(0);
  const [glimpse, setGlimpse] = useState(false);
  const [pausedUntil, setPausedUntil] = useState(0);
  useEffect(() => {
    if (glimpse || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => { if (Date.now() >= pausedUntil) setFrame((f) => (f + 1) % SNEAKS.length); }, 4500);
    return () => clearInterval(t);
  }, [glimpse, pausedUntil]);
  const pickFrame = (i: number) => { setFrame(i); setPausedUntil(Date.now() + 15000); };
  const sneak = SNEAKS[frame]!;
  return (
    <section className="relative overflow-hidden bg-black border-b border-[var(--border)] flex flex-col min-h-[calc(100svh-6.5rem)]" aria-label="WARDI Prototype 01 teaser">
      {/* hero sneak — deliberately boring rendering for real WebKit:
          one plain img, opacity 1, no clip-path / blend / transform /
          transition-dependent visibility. Fragment crop comes from
          object-position; left edge fades into black via one plain
          gradient overlay. */}
      <div className={`absolute top-0 right-0 bottom-0 overflow-hidden ${glimpse ? "w-[88%] lg:w-[64%]" : "w-[78%] lg:w-[56%]"}`} style={{ zIndex: 0 }}>
        {SNEAKS.map((s, i) => (
          <img key={s.label} src={s.src} alt={i === frame ? s.alt : ""} aria-hidden={i !== frame} loading="eager" fetchPriority={i === 0 ? "high" : "auto"} decoding="async"
            className={`absolute inset-0 w-full h-full object-cover ${i === frame ? "opacity-100" : "opacity-0"}`}
            style={{ objectPosition: s.pos, zIndex: 0 }} />
        ))}
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true"
          style={{ zIndex: 1, background: glimpse ? "linear-gradient(90deg, #000000 0%, rgba(0,0,0,0.45) 18%, rgba(0,0,0,0.18) 55%, rgba(0,0,0,0.10) 100%)" : "linear-gradient(90deg, #000000 0%, rgba(0,0,0,0.65) 18%, rgba(0,0,0,0.35) 55%, rgba(0,0,0,0.25) 100%)" }} />
      </div>

      {/* letterbox strip */}
      <div className="relative z-10 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 py-3.5 flex items-center justify-between gap-3">
          <span className="text-[9px] sm:text-[10px] font-semibold tracking-[0.22em] sm:tracking-[0.3em] text-[var(--dim)] whitespace-nowrap">TEASER 0{frame + 1} · {sneak.label.replace(/^Sneak \d+ — /, "").toUpperCase()}</span>
          <span className="text-[9px] sm:text-[10px] font-semibold tracking-[0.22em] sm:tracking-[0.3em] text-[var(--dim)] whitespace-nowrap">REVEAL WITHHELD</span>
        </div>
      </div>

      <div className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-5 sm:px-6 py-14 sm:py-20 flex flex-col justify-center">
        <p className="label text-[var(--silver)]">Prototype 01 · Pre-launch · Not yet revealed</p>
        <h1 className="font-bold uppercase leading-[0.92] tracking-tight text-[15vw] sm:text-7xl lg:text-8xl mt-6">
          Something<br />is coming.
        </h1>
        <p className="mt-6 text-base sm:text-lg text-[var(--dim)] max-w-md leading-relaxed">
          A mark. A seam. A silhouette. That's all you get — for now.
          Discipline. Dominance. Purpose.
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-3">
          <button onClick={() => scrollToId("formation")} className={btnPrimary}>JOIN THE FORMATION <IconArrow /></button>
          <button
            aria-pressed={glimpse}
            aria-label="Press and hold to glimpse the hero piece"
            className={`${btnGhost} touch-none select-none ${glimpse ? "border-[var(--silver)] text-white" : ""}`}
            onPointerDown={() => setGlimpse(true)}
            onPointerUp={() => setGlimpse(false)}
            onPointerLeave={() => setGlimpse(false)}
            onPointerCancel={() => setGlimpse(false)}
            onKeyDown={(e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (!e.repeat) setGlimpse(true); } }}
            onKeyUp={() => setGlimpse(false)}
            onBlur={() => setGlimpse(false)}
            onContextMenu={(e) => e.preventDefault()}
          >
            {glimpse ? "THAT'S ALL YOU GET" : "HOLD TO GLIMPSE"}
          </button>
        </div>
        <button onClick={() => ctx.go({ kind: "shop" })} className="mt-5 self-start label text-[var(--dim)] py-2 hover:text-[var(--text)] inline-flex items-center gap-2">
          Explore Prototype 01 <IconArrow />
        </button>
      </div>

      {/* teaser frame strip */}
      <div className="relative z-10 border-t border-white/10 bg-black/40">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 py-2 flex items-center justify-between gap-4">
          <button onClick={() => scrollToId("idea")} className="label text-[var(--dim)] py-2 hover:text-[var(--text)] whitespace-nowrap">Scroll ↓</button>
          <div className="flex items-center gap-4 min-w-0">
            <span key={frame} className="text-[9px] sm:text-[10px] font-semibold tracking-[0.18em] sm:tracking-[0.26em] uppercase text-[var(--silver)] whitespace-nowrap">{sneak.label}</span>
            <div className="flex items-center" role="group" aria-label="Teaser frames">
              {SNEAKS.map((s, i) => (
                <button key={s.label} aria-label={`Show ${s.label.toLowerCase()}`} aria-pressed={i === frame} onClick={() => pickFrame(i)} className="px-1.5 py-3">
                  <span className={`block h-[3px] transition-all duration-500 ${i === frame ? "w-8 bg-[var(--bone)]" : "w-4 bg-white/30"}`} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}


/* ---------- dossiers — the Prototype 01 boards stay sealed. Each piece is
   teased, not disclosed: a cropped sneak through a diagonal aperture, a
   few permitted clues, and the specification redacted until launch.
   Enough to understand what is coming; nothing that gives the board away. ---------- */
type Tease = { classification: string; silhouette: string; clues: string[]; pos: string; scale: number; sneakAlt: string };
const TEASE: Record<string, Tease> = {
  "compression-01": {
    classification: "Hero piece", silhouette: "Second-skin compression",
    clues: ["The hero piece. It leads the launch.", "Tonal mark. Nothing loud.", "Not just a tee — a second skin."],
    pos: "86% 40%", scale: 1.55,
    sneakAlt: "A sneak of the compression tee's shoulder construction and tonal sleeve W emblem in near-darkness. The full garment and its board are withheld.",
  },
  "jogger-01": {
    classification: "Launch range", silhouette: "Baggy wide leg",
    clues: ["Heavyweight. A dominant silhouette.", "Built to move. Made to lead.", "Storage where you don't expect it."],
    pos: "30% 22%", scale: 1.6,
    sneakAlt: "A sneak of the baggy jogger's waistband, drawcord and partial tonal print in near-darkness. The full garment and its board are withheld.",
  },
  "cap-01": {
    classification: "Launch range", silhouette: "Structured crown",
    clues: ["Minimal. Tactical. Ruthless.", "Tonal embroidery, black on black.", "Metal hardware. One size."],
    pos: "86% 52%", scale: 1.6,
    sneakAlt: "A sneak of the cap's side panel and tonal W emblem in near-darkness. The full piece and its board are withheld.",
  },
};

function Redacted({ width }: { width: string }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span aria-hidden="true" className={`redact-bar inline-block h-[13px] ${width}`} />
      <span className="text-[10px] font-semibold tracking-[0.24em] text-[var(--faint)]">WITHHELD</span>
    </span>
  );
}

function Dossier({ p, index, ctx }: { p: Product; index: number; ctx: Ctx }) {
  const tease = TEASE[p.id]!;
  const [glimpse, setGlimpse] = useState(false);
  const [seen, setSeen] = useState(false);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) { setSeen(true); return; }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { setSeen(true); io.disconnect(); }
    }, { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const flip = index % 2 === 1;
  const rows: [string, ReactNode][] = [
    ["Colourway", "All Black"],
    ["Silhouette", tease.silhouette],
    ["Material", <Redacted key="m" width="w-20 sm:w-36" />],
    ["Construction", <Redacted key="c" width="w-28 sm:w-52" />],
    ["Full board", "Opens at launch"],
  ];
  return (
    <article ref={ref} className={`dossier relative border border-[var(--border)] bg-black overflow-hidden ${seen ? "dossier-in" : ""}`} style={{ transitionDelay: `${index * 70}ms` }}>
      <div className="flex items-center justify-between gap-3 px-5 sm:px-6 py-3 border-b border-white/10 text-[9px] sm:text-[10px] font-semibold tracking-[0.22em] sm:tracking-[0.3em] text-[var(--dim)]">
        <span className="whitespace-nowrap">FILE {p.code}</span>
        <span className="whitespace-nowrap hidden sm:inline">CLASSIFICATION: {tease.classification.toUpperCase()}</span>
        <span className="whitespace-nowrap">STATUS: SEALED</span>
      </div>
      <div className="grid md:grid-cols-12">
        <div className={`relative min-h-[300px] md:min-h-[460px] md:col-span-5 overflow-hidden ${flip ? "md:order-2" : ""}`}>
          <div className="absolute inset-0 transition-[clip-path] duration-700 ease-out"
            style={{ clipPath: glimpse ? "polygon(0 0, 100% 0, 100% 100%, 0 100%)" : flip ? "polygon(16% 0, 100% 0, 84% 100%, 0 100%)" : "polygon(0 0, 84% 0, 100% 100%, 16% 100%)" }}>
            <img src={p.img} alt={tease.sneakAlt} loading="lazy"
              className={`w-full h-full object-cover contrast-110 saturate-0 transition-[filter,transform] duration-700 ${glimpse ? "brightness-110" : "brightness-105"}`}
              style={{ objectPosition: tease.pos, transform: `scale(${glimpse ? tease.scale * 0.9 : tease.scale})`, transformOrigin: tease.pos }} />
          </div>
          <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/55 via-transparent to-black/25" aria-hidden="true" />
          <div className="teaser-sweep absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/10 to-transparent pointer-events-none" aria-hidden="true" />
          <div className="teaser-grain absolute inset-0 pointer-events-none opacity-[0.08] mix-blend-overlay" aria-hidden="true" />
          <span aria-hidden="true" className="absolute bottom-5 right-5 -rotate-6 border-2 border-[var(--silver)]/50 bg-black/40 px-3 py-1.5 text-[10px] font-bold tracking-[0.34em] text-[var(--silver)]">SEALED</span>
          <span className="absolute top-4 left-5 text-[9px] sm:text-[10px] font-semibold tracking-[0.26em] text-[var(--dim)]">SNEAK ONLY — FULL PIECE WITHHELD</span>
        </div>
        <div className="md:col-span-7 p-6 sm:p-10 flex flex-col">
          <p className="label text-[var(--faint)]">{p.category} · Prototype 01</p>
          <h3 className="font-bold uppercase leading-[0.95] tracking-tight text-4xl sm:text-6xl mt-4">{p.name}</h3>
          <p className="label mt-4 text-[var(--silver)]">{p.tagline}</p>
          <ul className="mt-7 space-y-2.5 text-[15px] sm:text-base text-[var(--dim)]">
            {tease.clues.map((c) => (
              <li key={c} className="flex gap-3"><span aria-hidden="true" className="text-[var(--silver)] font-bold">+</span>{c}</li>
            ))}
          </ul>
          <dl className="mt-8 border-t border-[var(--border)]">
            {rows.map(([k, v]) => (
              <div key={k} className="flex items-center justify-between gap-4 py-3 border-b border-[var(--border)]">
                <dt className="text-[10px] font-semibold tracking-[0.26em] uppercase text-[var(--faint)]">{k}</dt>
                <dd className="text-sm font-semibold tracking-wide text-right">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-auto pt-8 flex flex-wrap items-center gap-3">
            <button
              aria-pressed={glimpse}
              aria-label={`Press and hold to glimpse the ${p.name}`}
              className={`${btnGhost} touch-none select-none ${glimpse ? "border-[var(--silver)] text-white" : ""}`}
              onPointerDown={() => setGlimpse(true)}
              onPointerUp={() => setGlimpse(false)}
              onPointerLeave={() => setGlimpse(false)}
              onPointerCancel={() => setGlimpse(false)}
              onKeyDown={(e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (!e.repeat) setGlimpse(true); } }}
              onKeyUp={() => setGlimpse(false)}
              onBlur={() => setGlimpse(false)}
              onContextMenu={(e) => e.preventDefault()}
            >
              {glimpse ? "THAT'S ALL YOU GET" : "HOLD TO GLIMPSE"}
            </button>
            <button onClick={() => ctx.go(p.id === "standard-001" ? { kind: "standard" } : { kind: "product", id: p.id })} className="label text-[var(--dim)] py-2 px-1 hover:text-[var(--text)] inline-flex items-center gap-2">
              Register interest <IconArrow />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

function Home({ ctx }: { ctx: Ctx }) {
  return (
    <main>
      <TeaserHero ctx={ctx} />

      {/* the idea */}
      <section id="idea" className="max-w-7xl mx-auto px-5 sm:px-6 py-16 sm:py-24 grid lg:grid-cols-12 gap-8 scroll-mt-24">
        <p className="lg:col-span-2 label text-[var(--faint)]">01 / The idea</p>
        <div className="lg:col-span-7">
          <h2 className="font-bold uppercase leading-[0.95] tracking-tight text-4xl sm:text-6xl">More than<br />what you wear.</h2>
          <p className="mt-6 text-lg leading-relaxed text-[var(--dim)] max-w-xl">
            WARDI is not just what you wear, it's what you stand for. Engineered for the relentless — athletic
            functionality, tactical design language and contemporary streetwear, held to one standard.
            Built for those who lead in silence and let their standards speak.
          </p>
        </div>
        <div className="lg:col-span-3 grid grid-cols-3 lg:grid-cols-1 gap-0 border border-[var(--border)] divide-x lg:divide-x-0 lg:divide-y divide-[var(--border)] self-start">
          {[["Discipline", "Design with restraint."], ["Dominance", "A silhouette that commands."], ["Purpose", "Function over noise."]].map(([a, b]) => (
            <div key={a} className="p-4">
              <p className="label">{a}</p>
              <p className="text-sm text-[var(--dim)] mt-1.5">{b}</p>
            </div>
          ))}
        </div>
      </section>

      {/* featured collection */}
      <section className="border-y border-[var(--border)] bg-[var(--surface)]/40">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 py-16 sm:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div>
              <p className="label text-[var(--faint)]">02 / Prototype 01</p>
              <h2 className="font-bold uppercase tracking-tight text-4xl sm:text-6xl leading-none mt-3">The first three</h2>
            </div>
            <button onClick={() => ctx.go({ kind: "shop" })} className="label inline-flex items-center gap-2 py-2 hover:text-[var(--silver)]">Shop all <IconArrow /></button>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-12">
            {PRODUCTS.map((p, i) => <ProductCard key={p.id} p={p} ctx={ctx} offset={i === 1} />)}
          </div>
          <p className="mt-10 text-sm text-[var(--dim)] border-t border-[var(--border)] pt-5">
            Prototype 01, pre-launch. INR prices announce at launch — build your bag now and register checkout
            interest. No payment is taken until checkout opens.
          </p>
        </div>
      </section>

      {/* construction — macro details from the boards */}
      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-16 sm:py-24">
        <div className="grid lg:grid-cols-12 gap-8 mb-12">
          <p className="lg:col-span-2 label text-[var(--faint)]">03 / Construction</p>
          <div className="lg:col-span-10">
            <h2 className="font-bold uppercase leading-[0.95] tracking-tight text-4xl sm:text-6xl">Engineered<br />with intent.</h2>
            <p className="mt-6 text-lg leading-relaxed text-[var(--dim)] max-w-2xl">
              Black on black. Tonal branding, flatlock seams, woven labels, metal hardware. Every detail is
              specified on the Prototype 01 boards — nothing decorative, nothing loud.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-px bg-[var(--border)] border border-[var(--border)]">
          {MACROS.map((m) => (
            <figure key={m.label} className="bg-[var(--bg)]">
              <img src={m.src} alt={m.alt} loading="lazy" className="w-full aspect-[4/3] object-cover" />
              <figcaption className="px-4 py-3.5 flex items-baseline justify-between gap-2">
                <span className="text-[11px] font-semibold tracking-[0.2em] uppercase">{m.label}</span>
                <span className="text-[10px] tracking-[0.18em] uppercase text-[var(--faint)] text-right">{m.sub}</span>
              </figcaption>
            </figure>
          ))}
        </div>
        <ul className="mt-12 divide-y divide-[var(--border)] border-y border-[var(--border)]">
          {PRODUCTS.map((p) => (
            <li key={p.id}>
              <button onClick={() => ctx.go(p.id === "standard-001" ? { kind: "standard" } : { kind: "product", id: p.id })} className="w-full py-5 grid grid-cols-[auto_1fr_auto] sm:grid-cols-[90px_1fr_1fr_auto] items-center gap-4 text-left group">
                <span className="label text-[var(--faint)]">{p.code}</span>
                <span className="font-cond font-bold uppercase text-2xl tracking-wide group-hover:text-[var(--silver)]">{p.name}</span>
                <span className="hidden sm:block text-sm text-[var(--dim)]">{p.tagline}</span>
                <IconArrow />
              </button>
            </li>
          ))}
        </ul>
      </section>

      {/* editorial — jogger in motion */}
      <section className="relative border-y border-[var(--border)] overflow-hidden">
        <img src={joggerAction} alt="WARDI baggy jogger worn in motion against a concrete wall" loading="lazy" className="absolute inset-0 w-full h-full object-cover object-[50%_35%] opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-black/20" aria-hidden="true" />
        <div className="relative max-w-7xl mx-auto px-5 sm:px-6 py-24 sm:py-36">
          <p className="label text-[var(--silver)]">Built to move. Made to lead.</p>
          <h2 className="font-bold uppercase leading-[0.92] tracking-tight text-[13vw] sm:text-7xl lg:text-8xl mt-5">
            Be ruthless.<br />Be WARDI.
          </h2>
          <p className="label mt-7 text-[var(--dim)]">No compromises. No excuses. Only standards.</p>
        </div>
      </section>

      {/* dossiers — the boards stay sealed; teased, not disclosed */}
      <section id="dossiers" className="max-w-7xl mx-auto px-5 sm:px-6 py-16 sm:py-24 scroll-mt-24">
        <div className="grid lg:grid-cols-12 gap-8 mb-12">
          <p className="lg:col-span-2 label text-[var(--faint)]">04 / The dossiers</p>
          <div className="lg:col-span-10">
            <h2 className="font-bold uppercase leading-[0.95] tracking-tight text-4xl sm:text-6xl">Known.<br />Not shown.</h2>
            <p className="mt-6 text-lg leading-relaxed text-[var(--dim)] max-w-2xl">
              Three pieces. All black. That is the briefing. The Prototype 01 boards — material, construction,
              every specified detail — stay sealed until launch. What surfaces here is enough to know what is
              coming. The rest is earned.
            </p>
          </div>
        </div>
        <div className="space-y-5">
          {PRODUCTS.map((p, i) => <Dossier key={p.id} p={p} index={i} ctx={ctx} />)}
        </div>
        <div className="mt-5 border border-[var(--border)] bg-[var(--surface)]/60 px-6 py-7 sm:px-10 flex flex-wrap items-center justify-between gap-5">
          <div>
            <p className="font-cond font-bold uppercase text-2xl sm:text-3xl tracking-wide">The full reveal goes to the formation first.</p>
            <p className="text-sm text-[var(--dim)] mt-1.5">Boards, pricing and release access — announced to the list before anyone else.</p>
          </div>
          <button onClick={() => scrollToId("formation")} className={btnPrimary}>JOIN THE FORMATION <IconArrow /></button>
        </div>
      </section>

      {/* THE STANDARD 001 — exclusive drop */}
      <section className="relative border-t border-[var(--border)] overflow-hidden bg-[#151719]">
        <img src={STANDARD.img} alt="" aria-hidden="true" loading="lazy" className="absolute inset-0 w-full h-full object-cover object-[72%_15%] opacity-55" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/55 to-black/15" aria-hidden="true" />
        <div className="relative max-w-7xl mx-auto px-5 sm:px-6 py-24 sm:py-32">
          <p className="label text-[#A49B89]">Exclusive Performance Release 001</p>
          <h2 className="font-bold uppercase leading-[0.92] tracking-tight text-[13vw] sm:text-7xl lg:text-8xl mt-5">The Standard 001</h2>
          <p className="label mt-6 text-[var(--silver)]">Obsidian · One standard. No compromises.</p>
          <button onClick={() => ctx.go({ kind: "standard" })} className={`${btnPrimary} mt-9`}>EXPLORE THE DROP <IconArrow /></button>
          <p className="mt-6 text-[11px] tracking-[0.2em] uppercase text-[#A49B89]">Concept imagery — final product photography to come</p>
        </div>
      </section>

      {/* identity / ecosystem */}
      <section className="border-t border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 py-16 sm:py-24 grid lg:grid-cols-12 gap-8">
          <p className="lg:col-span-2 label text-[var(--faint)]">05 / Identity</p>
          <div className="lg:col-span-10">
            <Logo className="w-56 sm:w-64 h-auto" alt="WARDI® — Earned, not given." />
            <h2 className="font-bold uppercase leading-[0.95] tracking-tight text-4xl sm:text-6xl mt-8">The standard is<br />yours to set.</h2>
            <p className="mt-6 text-lg leading-relaxed text-[var(--dim)] max-w-2xl">
              WARDI is more than a brand. It is a standard — built for the few who refuse to blend in.
              Performance is what it does. Identity is what it means.
            </p>
            <div className="mt-12 grid sm:grid-cols-3 gap-px bg-[var(--border)] border border-[var(--border)]">
              {FUTURE.map((f) => (
                <div key={f.name} className="bg-[var(--bg)] p-5">
                  <p className="font-cond font-bold uppercase text-xl leading-tight tracking-wide">{f.name}</p>
                  <p className="text-sm text-[var(--dim)] mt-2">{f.note}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-sm text-[var(--dim)]">
              Apparel first. The ecosystem — community, WARDI Trials and Forge — is the long-term vision.
              It is not live yet, and we won't pretend otherwise.
            </p>
          </div>
        </div>
      </section>

      <Newsletter />
    </main>
  );
}

function Newsletter() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const sub = useMutation({
    mutationFn: (e: string) => api.subscribeNewsletter({ email: e }),
    onSuccess: (r) => { setMsg(r.message); setEmail(""); },
    onError: (e) => setMsg(e instanceof Error ? e.message : "Something went wrong. Try again."),
  });
  const submit = (ev: FormEvent) => {
    ev.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setMsg("Enter a valid email address."); return; }
    sub.mutate(email.trim());
  };
  return (
    <section id="formation" className="border-t border-[var(--border)] bg-[var(--surface)]/60 scroll-mt-24">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 py-16 sm:py-20 grid lg:grid-cols-2 gap-10 items-center">
        <div>
          <p className="label text-[var(--faint)]">The formation</p>
          <h2 className="font-bold uppercase leading-[0.95] tracking-tight text-4xl sm:text-6xl mt-4">Stay in the<br />formation.</h2>
          <p className="mt-4 text-[var(--dim)] max-w-md leading-relaxed">First word on the Prototype 01 launch — pricing, sizing and release access, straight to your inbox. No noise.</p>
        </div>
        <form onSubmit={submit} noValidate>
          <label htmlFor="newsletter-email" className="label text-[var(--dim)]">Email address</label>
          <div className="mt-3 flex">
            <input id="newsletter-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.in" className="flex-1 min-w-0 bg-[var(--bg)] border border-[var(--border)] text-[var(--text)] px-4 py-4 outline-none placeholder:text-[var(--faint)] focus:border-[var(--silver)]" />
            <button type="submit" disabled={sub.isPending} className="bg-[var(--bone)] text-[var(--ink)] font-semibold tracking-[0.18em] text-[13px] px-6 disabled:opacity-60">{sub.isPending ? "JOINING…" : "JOIN"}</button>
          </div>
          {msg && <p role="status" className="mt-3 text-sm font-medium">{msg}</p>}
        </form>
      </div>
    </section>
  );
}

/* ---------- product card ---------- */
function ProductCard({ p, ctx, offset }: { p: Product; ctx: Ctx; offset?: boolean }) {
  const wished = ctx.wishlist.includes(p.id);
  const [hover, setHover] = useState(false);
  const alt = p.gallery[1] ?? p.gallery[0]!;
  return (
    <article className={offset ? "lg:mt-14" : ""}>
      <div className="relative group bg-[var(--surface)] border border-[var(--border)]"
        onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
        <button onClick={() => ctx.go(p.id === "standard-001" ? { kind: "standard" } : { kind: "product", id: p.id })} aria-label={`View ${p.name} — Prototype 01`} className="block w-full relative">
          <img src={p.img} alt={p.alt} loading="lazy" className={`w-full aspect-[3/4] object-cover transition-opacity duration-500 ${hover ? "opacity-0" : "opacity-100"}`} />
          <img src={alt.src} alt="" aria-hidden="true" loading="lazy" className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${hover ? "opacity-100" : "opacity-0"}`} />
        </button>
        <span className="absolute top-3 left-3 bg-black/70 backdrop-blur-sm border border-white/15 text-[var(--bone)] text-[10px] font-semibold tracking-[0.2em] px-2.5 py-1.5">{p.code} · PROTOTYPE 01</span>
        <button aria-label={wished ? `Remove ${p.name} from wishlist` : `Save ${p.name} to wishlist`} aria-pressed={wished} onClick={() => ctx.toggleWish(p.id)} className="absolute top-2 right-2 p-2.5 bg-black/60 backdrop-blur-sm border border-white/15 text-[var(--bone)]"><IconHeart filled={wished} /></button>
        <button onClick={() => ctx.setQuick(p)} className="absolute bottom-3 left-3 right-3 bg-[var(--bone)] text-[var(--ink)] font-semibold tracking-[0.18em] text-[12px] py-3.5 sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100 transition-opacity">QUICK ADD</button>
      </div>
      <div className="pt-4 flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.26em] text-[var(--faint)] uppercase">{p.category} · All Black</p>
          <button onClick={() => ctx.go(p.id === "standard-001" ? { kind: "standard" } : { kind: "product", id: p.id })} className="font-cond font-bold uppercase text-2xl leading-tight text-left py-0.5 tracking-wide">{p.name}</button>
          <p className="text-sm text-[var(--dim)]">{p.tagline}</p>
        </div>
        <p className="text-right shrink-0"><span className="font-semibold">₹ —</span><span className="block text-xs text-[var(--dim)]">price at launch</span></p>
      </div>
    </article>
  );
}

function SizeColourPicker({ p, size, setSize, colour, setColour, highlightSize = false, sizeId }: { p: Product; size: string; setSize: (s: string) => void; colour: string; setColour: (s: string) => void; highlightSize?: boolean; sizeId?: string }) {
  return (
    <div className="space-y-6">
      <div>
        <p className="label text-[var(--dim)] mb-3">Colourway — {colour}</p>
        <div className="flex gap-2">
          {p.colours.map((c) => (
            <button key={c.name} aria-label={`Colour ${c.name}`} aria-pressed={colour === c.name} onClick={() => setColour(c.name)} className={`w-11 h-11 border-2 ${colour === c.name ? "border-[var(--bone)]" : "border-[var(--border)]"}`} style={{ background: c.hex }} />
          ))}
        </div>
      </div>
      <div id={sizeId} className={`scroll-mt-28 ${highlightSize ? "outline outline-2 outline-[var(--bone)] -outline-offset-2" : ""}`}>
        <p className="label text-[var(--dim)] mb-3">{highlightSize ? "Size — select one first" : "Size"}</p>
        <div className="flex flex-wrap gap-2">
          {p.sizes.map((s) => (
            <button key={s} aria-label={`Size ${s}`} aria-pressed={size === s} onClick={() => setSize(s)} className={`min-w-[52px] px-4 py-3 border font-semibold tracking-wide ${size === s ? "bg-[var(--bone)] text-[var(--ink)] border-[var(--bone)]" : "border-[var(--border)] hover:border-[var(--silver)]"}`}>{s}</button>
          ))}
        </div>
      </div>
    </div>
  );
}

function QuickView({ p, ctx, close }: { p: Product; ctx: Ctx; close: () => void }) {
  const [size, setSize] = useState(p.sizes.length === 1 ? p.sizes[0]! : "");
  const [colour, setColour] = useState(p.colours[0]?.name ?? "");
  const [err, setErr] = useState("");
  return (
    <div className="fixed inset-0 z-[60] bg-black/70 flex items-end sm:items-center justify-center" role="dialog" aria-label={`Quick add ${p.name}`} onClick={close}>
      <div className="bg-[var(--bg)] border border-[var(--border)] w-full max-w-2xl max-h-[92svh] overflow-y-auto pb-safe" onClick={(e) => e.stopPropagation()}>
        <div className="grid sm:grid-cols-2">
          <img src={p.img} alt={p.alt} className="w-full h-56 sm:h-full object-cover" />
          <div className="p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="label text-[var(--faint)]">{p.code} · {p.category} · Prototype 01</p>
                <h3 className="font-cond font-bold uppercase text-3xl leading-tight mt-2 tracking-wide">{p.name}</h3>
                <p className="mt-2"><span className="font-semibold">₹ —</span> <span className="text-sm text-[var(--dim)]">INR price announced at launch</span></p>
              </div>
              <button className="p-2 -mr-2" aria-label="Close quick add" onClick={close}><IconX /></button>
            </div>
            <div className="mt-6"><SizeColourPicker p={p} size={size} setSize={(s) => { setSize(s); setErr(""); }} colour={colour} setColour={setColour} highlightSize={!!err} /></div>
            {err && <p role="alert" className="mt-4 text-sm font-medium text-red-300">{err}</p>}
            <button className="mt-6 w-full bg-[var(--bone)] text-[var(--ink)] font-semibold tracking-[0.18em] text-[13px] py-4" onClick={() => { if (!size) { setErr("Select a size first."); ctx.setToast("Select a size first."); return; } ctx.addToBag(p, size, colour); }}>ADD TO BAG</button>
            <button className="mt-2 w-full border border-[var(--border)] font-semibold tracking-[0.18em] text-[13px] py-4 hover:border-[var(--silver)]" onClick={() => { close(); ctx.go(p.id === "standard-001" ? { kind: "standard" } : { kind: "product", id: p.id }); }}>FULL DETAILS</button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- shop ---------- */
function Shop({ ctx, initialCategory }: { ctx: Ctx; initialCategory: string }) {
  const [category, setCategory] = useState(initialCategory);
  const [size, setSize] = useState("All sizes");
  const [colour, setColour] = useState("All colours");
  const [sort, setSort] = useState("featured");
  const [query, setQuery] = useState("");
  const colours = useMemo(() => ["All colours", ...Array.from(new Set(PRODUCTS.flatMap((p) => p.colours.map((c) => c.name))))], []);
  const sizes = useMemo(() => ["All sizes", ...Array.from(new Set(PRODUCTS.flatMap((p) => p.sizes)))], []);
  const results = useMemo(() => {
    let r = PRODUCTS.filter((p) =>
      (category === "All" || p.category === category) &&
      (size === "All sizes" || p.sizes.includes(size)) &&
      (colour === "All colours" || p.colours.some((c) => c.name === colour)) &&
      (`${p.name} ${p.category} ${p.code}`.toLowerCase().includes(query.trim().toLowerCase())));
    if (sort === "name") r = [...r].sort((a, b) => a.name.localeCompare(b.name));
    return r;
  }, [category, size, colour, sort, query]);
  const futureCat = FUTURE.find((f) => f.name === category);
  const selectCls = "bg-[var(--surface)] border border-[var(--border)] px-3 py-2.5 text-sm font-medium w-full text-[var(--text)] outline-none focus:border-[var(--silver)]";
  return (
    <main className="max-w-7xl mx-auto px-5 sm:px-6 py-10 sm:py-14">
      <p className="label text-[var(--faint)]">WARDI / Shop / Prototype 01</p>
      <h1 className="font-bold uppercase tracking-tight leading-none text-5xl sm:text-7xl mt-3">{category === "All" ? "The collection" : category}</h1>
      <p className="mt-4 text-[var(--dim)] max-w-xl leading-relaxed">{results.length === 0 ? "No pieces here yet — Prototype 01 launches first." : `${results.length} ${results.length === 1 ? "piece" : "pieces"}. All black. Pre-launch — INR pricing announces at launch. Build your bag now, register interest, pay nothing yet.`}</p>

      <button onClick={() => ctx.go({ kind: "standard" })} className="mt-8 w-full text-left border border-[#393B3D] bg-[#151719] px-5 py-5 flex flex-wrap items-center justify-between gap-3 hover:border-[#A49B89]">
        <span><span className="label text-[#A49B89] block">Exclusive Performance Release 001</span>
        <span className="font-cond font-bold uppercase text-2xl sm:text-3xl tracking-wide block mt-1.5">The Standard 001 — Obsidian</span></span>
        <span className="label inline-flex items-center gap-2">Explore the drop <IconArrow /></span>
      </button>

      <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Category filters">
        {CATEGORIES.map((c) => (
          <button key={c} aria-pressed={category === c} onClick={() => setCategory(c)} className={`shrink-0 px-4 py-2.5 border text-[11px] font-semibold tracking-[0.18em] uppercase ${category === c ? "bg-[var(--bone)] text-[var(--ink)] border-[var(--bone)]" : "border-[var(--border)] text-[var(--dim)] hover:border-[var(--silver)] hover:text-[var(--text)]"}`}>{c}</button>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="col-span-2 lg:col-span-1">
          <label htmlFor="shop-search" className="label text-[var(--dim)]">Search</label>
          <input id="shop-search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Compression, jogger, cap…" className={`${selectCls} mt-2 placeholder:text-[var(--faint)]`} />
        </div>
        <div><label htmlFor="f-size" className="label text-[var(--dim)]">Size</label>
          <select id="f-size" value={size} onChange={(e) => setSize(e.target.value)} className={`${selectCls} mt-2`}>{sizes.map((s) => <option key={s}>{s}</option>)}</select></div>
        <div><label htmlFor="f-colour" className="label text-[var(--dim)]">Colour</label>
          <select id="f-colour" value={colour} onChange={(e) => setColour(e.target.value)} className={`${selectCls} mt-2`}>{colours.map((c) => <option key={c}>{c}</option>)}</select></div>
        <div><span className="label text-[var(--dim)]">Price (INR)</span>
          <p className="mt-2 border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-sm text-[var(--dim)]">Announced at launch</p></div>
        <div><label htmlFor="f-sort" className="label text-[var(--dim)]">Sort</label>
          <select id="f-sort" value={sort} onChange={(e) => setSort(e.target.value)} className={`${selectCls} mt-2`}>
            <option value="featured">Featured</option><option value="name">Name A–Z</option>
          </select></div>
      </div>

      <p className="mt-8 label text-[var(--faint)]" role="status">{results.length} {results.length === 1 ? "piece" : "pieces"} · Prototype 01</p>
      {results.length > 0 ? (
        <div className="mt-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-12">
          {results.map((p) => <ProductCard key={p.id} p={p} ctx={ctx} />)}
        </div>
      ) : (
        <div className="mt-5 border border-[var(--border)] bg-[var(--surface)] p-8 sm:p-12 text-center">
          <div className="flex justify-center"><Logo className="w-44 h-auto" alt="WARDI® — Earned, not given." /></div>
          <h2 className="font-bold uppercase tracking-tight text-3xl sm:text-4xl mt-5">{futureCat ? "Not yet. On purpose." : "Nothing matches."}</h2>
          <p className="mt-3 text-[var(--dim)] max-w-md mx-auto leading-relaxed">{futureCat ? `${futureCat.name} — ${futureCat.note.toLowerCase()}. WARDI launches with Prototype 01 first; this joins when it can meet the standard.` : "Try a different search or clear the filters."}</p>
          <button onClick={() => { setCategory("All"); setQuery(""); setSize("All sizes"); setColour("All colours"); }} className={`${btnPrimary} mt-7`}>VIEW PROTOTYPE 01</button>
        </div>
      )}
    </main>
  );
}

/* ---------- product page ---------- */
function ProductPage({ ctx, id }: { ctx: Ctx; id: string }) {
  const p = PRODUCTS.find((x) => x.id === id) ?? PRODUCTS[0]!;
  const [size, setSize] = useState(p.sizes.length === 1 ? p.sizes[0]! : "");
  const [colour, setColour] = useState(p.colours[0]?.name ?? "");
  const [viewIdx, setViewIdx] = useState(0);
  const [err, setErr] = useState("");
  const [guide, setGuide] = useState(false);
  const v = p.gallery[viewIdx] ?? p.gallery[0]!;
  const wished = ctx.wishlist.includes(p.id);
  const needSize = () => { if (!size) { setErr("Select a size first."); ctx.setToast("Select a size first."); document.getElementById("size-selector")?.scrollIntoView({ behavior: "smooth", block: "center" }); return true; } setErr(""); return false; };
  return (
    <main className="max-w-7xl w-full min-w-0 mx-auto px-5 sm:px-6 py-8 sm:py-12 pb-28 lg:pb-16 overflow-x-clip">
      <button onClick={() => ctx.go({ kind: "shop" })} className="label text-[var(--dim)] py-2 hover:text-[var(--text)]">← Shop / {p.category}</button>
      <div className="lg:hidden mt-4"><p className="label text-[var(--faint)]">{p.stage} · Pre-launch</p><h1 className="font-bold uppercase leading-[0.95] tracking-tight text-4xl mt-3">{p.name}</h1><p className="label mt-3 text-[var(--silver)]">{p.tagline}</p></div>
      <div className="mt-4 grid lg:grid-cols-2 gap-10 min-w-0">
        <div className="min-w-0">
          <div className="relative border border-[var(--border)] bg-[var(--surface)]">
            <img key={v.src} src={v.src} alt={v.alt} className="w-full max-w-full h-auto max-h-[72svh] object-contain bg-[#141415]" />
            <span className="absolute top-3 left-3 bg-black/70 backdrop-blur-sm border border-white/15 text-[var(--bone)] text-[10px] font-semibold tracking-[0.2em] px-2.5 py-1.5">{p.code} · PROTOTYPE 01</span>
            <span className="absolute bottom-3 right-3 bg-black/70 backdrop-blur-sm border border-white/15 text-[var(--bone)] text-[10px] font-semibold tracking-[0.2em] px-2.5 py-1.5">{v.label.toUpperCase()}</span>
          </div>
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1 max-w-full min-w-0" role="group" aria-label="Product views">
            {p.gallery.map((x, i) => (
              <button key={x.label} aria-pressed={viewIdx === i} aria-label={`${x.label} view`} onClick={() => setViewIdx(i)} className={`shrink-0 w-24 border ${viewIdx === i ? "border-[var(--bone)]" : "border-[var(--border)]"}`}>
                <img src={x.src} alt="" className="w-full aspect-[4/3] object-cover" />
                <span className="block text-[9px] font-semibold tracking-[0.12em] uppercase py-1.5 px-1 leading-tight break-words">{x.label}</span>
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs text-[var(--dim)]">Panels from the {p.name} Prototype 01 board. Final product photography replaces these before orders open.</p>
          <div className="mt-8 border border-[var(--border)] bg-black p-6 relative overflow-hidden">
            <div className="teaser-grain absolute inset-0 pointer-events-none opacity-[0.08] mix-blend-overlay" aria-hidden="true" />
            <div className="relative">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[11px] font-semibold tracking-[0.2em] uppercase">Specification board</p>
                <span className="text-[10px] tracking-[0.18em] uppercase text-[var(--faint)]">{p.code} · Prototype 01</span>
              </div>
              <p className="font-bold uppercase tracking-tight text-3xl sm:text-4xl mt-4">Sealed until launch.</p>
              <dl className="mt-5 border-t border-[var(--border)]">
                {[["Material", "w-20 sm:w-28"], ["Construction", "w-28 sm:w-44"], ["Full board", "w-24 sm:w-36"]].map(([k, w]) => (
                  <div key={k} className="flex items-center justify-between gap-4 py-3 border-b border-[var(--border)]">
                    <dt className="text-[10px] font-semibold tracking-[0.26em] uppercase text-[var(--faint)]">{k}</dt>
                    <dd><Redacted width={w!} /></dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-sm text-[var(--dim)] leading-relaxed">The board opens with the launch reveal — formation members see it first.</p>
            </div>
          </div>
        </div>
        <div className="min-w-0">
          <p className="label text-[var(--faint)] hidden lg:block">{p.stage} · Pre-launch</p>
          <h1 className="font-bold uppercase leading-[0.95] tracking-tight text-4xl sm:text-6xl mt-4 hidden lg:block">{p.name}</h1>
          <p className="label mt-4 text-[var(--silver)] hidden lg:block">{p.tagline}</p>
          <p className="mt-5 text-xl"><span className="font-bold">₹ —</span> <span className="text-sm text-[var(--dim)]">INR · price announced at launch · GST invoice structure ready</span></p>
          <p className="mt-5 text-lg leading-relaxed text-[var(--dim)] break-words">{p.desc}</p>
          <div className="mt-8">
            <SpecRow items={[["Colourway", "All Black"], ["Stage", "Prototype 01"], ["Sizes", p.sizes.length === 1 ? "One size" : "S – XXL"], ["Price", "At launch"]]} />
          </div>
          <div className="mt-8"><SizeColourPicker p={p} size={size} setSize={(s) => { setSize(s); setErr(""); }} colour={colour} setColour={setColour} highlightSize={!!err} sizeId="size-selector" /></div>
          <button onClick={() => setGuide(true)} className="mt-4 text-sm font-semibold underline underline-offset-4 py-2">Size guide</button>
          {err && <p role="alert" className="mt-2 text-sm font-medium text-red-300">{err}</p>}
          <div className="mt-4 hidden lg:flex gap-3">
            <button className="flex-1 bg-[var(--bone)] text-[var(--ink)] font-semibold tracking-[0.18em] text-[13px] py-4 hover:bg-white" onClick={() => { if (!needSize()) ctx.addToBag(p, size, colour); }}>ADD TO BAG</button>
            <button className="flex-1 border border-[var(--silver)] font-semibold tracking-[0.18em] text-[13px] py-4 hover:bg-[var(--surface)]" onClick={() => { if (!needSize()) { ctx.addToBag(p, size, colour, false); ctx.go({ kind: "checkout" }); } }}>REGISTER INTEREST</button>
            <button aria-label={wished ? "Remove from wishlist" : "Save to wishlist"} aria-pressed={wished} onClick={() => ctx.toggleWish(p.id)} className="border border-[var(--border)] px-4 hover:border-[var(--silver)]"><IconHeart filled={wished} /></button>
          </div>
          <div className="mt-10 divide-y divide-[var(--border)] border-y border-[var(--border)]">
            {[
              ["Features — sealed until launch", "The full feature list sits on the sealed Prototype 01 board and opens with the launch reveal. What is cleared to know: " + p.tagline],
              ["Material & composition", "Withheld until launch. Composition is confirmed for production and published before orders open — nothing is claimed before then."],
              ["Fit", p.fit],
              ["Care", "Care instructions ship with the garment and publish here at launch."],
              ["Shipping & returns", "India-wide shipping with PIN-code serviceability, rates and returns policy publish when checkout opens. No orders or payments are taken before then."],
            ].map(([a, b]) => (
              <details key={a} className="group">
                <summary className="py-4 font-cond font-bold uppercase text-xl tracking-wide cursor-pointer list-none flex justify-between items-center gap-3">{a}<span aria-hidden="true" className="text-[var(--dim)] group-open:rotate-45 transition-transform text-2xl leading-none">+</span></summary>
                <p className="pb-5 text-[var(--dim)] leading-relaxed">{b}</p>
              </details>
            ))}
          </div>
        </div>
      </div>

      <section className="mt-20">
        <p className="label text-[var(--faint)]">Prototype 01</p>
        <h2 className="font-bold uppercase tracking-tight text-3xl sm:text-5xl mt-3">Complete the standard</h2>
        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-12">
          {PRODUCTS.filter((x) => x.id !== p.id).map((x) => <ProductCard key={x.id} p={x} ctx={ctx} />)}
        </div>
      </section>

      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 w-full bg-[var(--bg)] border-t border-[var(--border)] px-4 pt-3 pb-safe">
        <div className="flex gap-2">
          <button className="flex-1 bg-[var(--bone)] text-[var(--ink)] font-semibold tracking-[0.16em] text-[13px] py-4" onClick={() => { if (!needSize()) ctx.addToBag(p, size, colour); }}>ADD TO BAG{size ? ` · ${size}` : ""}</button>
          <button aria-label={wished ? "Remove from wishlist" : "Save to wishlist"} aria-pressed={wished} onClick={() => ctx.toggleWish(p.id)} className="border border-[var(--border)] px-4"><IconHeart filled={wished} /></button>
        </div>
      </div>

      {guide && (
        <div className="fixed inset-0 z-[60] bg-black/70 flex items-end sm:items-center justify-center" role="dialog" aria-label="Size guide">
          <div className="bg-[var(--bg)] border border-[var(--border)] w-full max-w-lg p-6 pb-safe max-h-[90svh] overflow-y-auto">
            <div className="flex items-center justify-between"><h3 className="font-bold uppercase tracking-tight text-2xl">Size guide</h3>
              <button className="p-2" aria-label="Close size guide" onClick={() => setGuide(false)}><IconX /></button></div>
            {p.sizes.length === 1 ? (
              <p className="mt-4 text-[var(--dim)] leading-relaxed">One size, structured fit, adjustable metal clasp. Final measurements publish with production samples at launch.</p>
            ) : (
              <>
                <p className="mt-3 text-[var(--dim)] leading-relaxed">Sizes run S–XXL. {p.fit}</p>
                <p className="mt-4 text-sm text-[var(--dim)] leading-relaxed">Final garment measurements publish with production samples at launch — we won't print numbers we haven't measured. Register your size now; confirm against the published chart before paying anything.</p>
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

/* ---------- bag / search ---------- */
function BagDrawer({ bag, setBag, close, go }: { bag: BagItem[]; setBag: (b: BagItem[]) => void; close: () => void; go: (v: View) => void }) {
  const setQty = (i: number, qty: number) => setBag(bag.map((x, j) => (j === i ? { ...x, qty } : x)).filter((x) => x.qty > 0));
  return (
    <div className="fixed inset-0 z-[60] bg-black/70" role="dialog" aria-label="Shopping bag" onClick={close}>
      <div className="absolute right-0 top-0 bottom-0 w-full max-w-md bg-[var(--bg)] border-l border-[var(--border)] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)]">
          <h2 className="font-bold uppercase tracking-tight text-xl">Your bag</h2>
          <button className="p-2" aria-label="Close bag" onClick={close}><IconX /></button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {bag.length === 0 ? (
            <div className="text-center py-16">
              <div className="flex justify-center"><Logo className="w-40 h-auto" alt="WARDI® — Earned, not given." /></div>
              <p className="font-bold uppercase tracking-tight text-3xl mt-6">Empty. For now.</p>
              <p className="text-[var(--dim)] mt-2">The standard starts with one piece.</p>
              <button onClick={() => go({ kind: "shop" })} className={`${btnPrimary} mt-7`}>EXPLORE COLLECTION</button>
            </div>
          ) : bag.map((item, i) => {
            const p = ALL_PRODUCTS.find((x) => x.id === item.productId);
            if (!p) return null;
            return (
              <div key={`${item.productId}-${item.size}-${item.colour}`} className="flex gap-4 py-4 border-b border-[var(--border)]">
                <img src={p.img} alt="" className="w-20 h-24 object-cover border border-[var(--border)]" />
                <div className="flex-1 min-w-0">
                  <p className="label text-[var(--faint)]">{p.code} · Prototype 01</p>
                  <p className="font-cond font-bold uppercase text-xl leading-tight tracking-wide mt-1">{p.name}</p>
                  <p className="text-sm text-[var(--dim)]">{item.colour} · Size {item.size}</p>
                  <p className="text-sm mt-1">₹ — <span className="text-[var(--dim)]">at launch</span></p>
                  <div className="mt-2 flex items-center gap-3">
                    <button aria-label={`Decrease quantity of ${p.name}`} onClick={() => setQty(i, item.qty - 1)} className="w-9 h-9 border border-[var(--border)] font-bold">−</button>
                    <span aria-label={`Quantity ${item.qty}`} className="font-semibold tabular-nums">{item.qty}</span>
                    <button aria-label={`Increase quantity of ${p.name}`} onClick={() => setQty(i, item.qty + 1)} className="w-9 h-9 border border-[var(--border)] font-bold">+</button>
                    <button aria-label={`Remove ${p.name} from bag`} onClick={() => setQty(i, 0)} className="text-sm font-semibold underline underline-offset-4 py-2 ml-auto">Remove</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        {bag.length > 0 && (
          <div className="border-t border-[var(--border)] px-5 py-4 pb-safe">
            <div className="flex justify-between text-sm"><span>Subtotal (INR)</span><span className="font-semibold">Announced at launch</span></div>
            <div className="flex justify-between text-sm mt-1 text-[var(--dim)]"><span>Shipping</span><span>Calculated at checkout</span></div>
            <button onClick={() => go({ kind: "checkout" })} className="mt-4 w-full bg-[var(--bone)] text-[var(--ink)] font-semibold tracking-[0.18em] text-[13px] py-4">PROCEED TO CHECKOUT</button>
            <p className="mt-2 text-xs text-[var(--dim)] text-center">Checkout registers your interest — no payment is taken until pricing and Razorpay go live.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function SearchOverlay({ ctx, close }: { ctx: Ctx; close: () => void }) {
  const [q, setQ] = useState("");
  const results = ALL_PRODUCTS.filter((p) => `${p.name} ${p.category} ${p.code}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <Overlay label="Search" close={close}>
      <label htmlFor="global-search" className="label text-[var(--dim)]">Search WARDI</label>
      <input id="global-search" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Compression, jogger, cap…" className="mt-3 w-full bg-[var(--surface)] border border-[var(--border)] px-4 py-4 text-lg outline-none placeholder:text-[var(--faint)] focus:border-[var(--silver)]" />
      <div className="mt-4 divide-y divide-[var(--border)]">
        {results.map((p) => (
          <button key={p.id} onClick={() => ctx.go(p.id === "standard-001" ? { kind: "standard" } : { kind: "product", id: p.id })} className="w-full flex items-center gap-4 py-4 text-left">
            <img src={p.img} alt="" className="w-14 h-[72px] object-cover border border-[var(--border)]" />
            <span className="flex-1">
              <span className="font-cond font-bold uppercase text-2xl block leading-tight tracking-wide">{p.name}</span>
              <span className="text-sm text-[var(--dim)]">{p.category} · {p.code} · Prototype 01 · ₹ — at launch</span>
            </span>
            <IconArrow />
          </button>
        ))}
        {results.length === 0 && <p className="py-10 text-[var(--dim)]" role="status">No pieces match “{q}”. Prototype 01 is three pieces — try “compression”.</p>}
      </div>
    </Overlay>
  );
}

/* ---------- checkout ---------- */
function Checkout({ bag, go, clearBag }: { bag: BagItem[]; go: (v: View) => void; clearBag: () => void }) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "", city: "", state: "", pinCode: "", discount: "" });
  const [err, setErr] = useState("");
  const [discountMsg, setDiscountMsg] = useState("");
  const [done, setDone] = useState<{ reference: string; message: string } | null>(null);
  const itemsText = bag.map((i) => {
    const p = ALL_PRODUCTS.find((x) => x.id === i.productId);
    return `${p?.name ?? i.productId} (${i.colour}, ${i.size}) × ${i.qty}`;
  }).join("; ");
  const submitM = useMutation({
    mutationFn: () => api.submitCheckoutInterest({
      name: form.name, email: form.email, phone: form.phone.replace(/[\s-]/g, "").replace(/^\+91/, ""), address: form.address,
      city: form.city, state: form.state, pinCode: form.pinCode, items: itemsText,
    }),
    onSuccess: (r) => { setDone(r); clearBag(); try { localStorage.setItem("wardi-registration", JSON.stringify({ reference: r.reference, items: itemsText, city: form.city, pinCode: form.pinCode, at: new Date().toISOString() })); } catch { /* ignore */ } },
    onError: (e) => setErr(e instanceof Error ? e.message : "Could not save. Try again."),
  });
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [k]: e.target.value });
  const inputCls = "w-full bg-[var(--surface)] border border-[var(--border)] px-4 py-3.5 outline-none placeholder:text-[var(--faint)] focus:border-[var(--silver)]";
  const labelCls = "label text-[var(--dim)] block mb-2";
  const onSubmit = (ev: FormEvent) => {
    ev.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return setErr("Enter a valid email address.");
    const phone = form.phone.replace(/[\s-]/g, "").replace(/^\+91/, "").replace(/^91(?=[6-9]\d{9}$)/, "");
    if (!/^[6-9]\d{9}$/.test(phone)) return setErr("Enter a 10-digit Indian mobile number.");
    if (!/^[1-9]\d{5}$/.test(form.pinCode.trim())) return setErr("Enter a valid 6-digit PIN code.");
    if (form.name.trim().length < 2 || form.address.trim().length < 8 || !form.city.trim() || !form.state.trim()) return setErr("Complete name, address, city and state.");
    setErr(""); submitM.mutate();
  };
  if (done) return (
    <main className="max-w-2xl mx-auto px-5 py-16 text-center">
      <div className="flex justify-center"><Logo className="w-48 h-auto" alt="WARDI® — Earned, not given." /></div>
      <p className="label text-[var(--faint)] mt-8">Reference {done.reference}</p>
      <h1 className="font-bold uppercase tracking-tight text-5xl sm:text-6xl leading-none mt-4">You're on<br />the list.</h1>
      <p className="mt-5 text-lg text-[var(--dim)] leading-relaxed">{done.message}</p>
      <p className="label mt-6 text-[var(--silver)]">Be ruthless. Be WARDI.</p>
      <button onClick={() => go({ kind: "shop" })} className={`${btnPrimary} mt-9`}>CONTINUE EXPLORING</button>
    </main>
  );
  if (bag.length === 0) return (
    <main className="max-w-2xl mx-auto px-5 py-16 text-center">
      <h1 className="font-bold uppercase tracking-tight text-5xl sm:text-6xl leading-none">Bag is empty.</h1>
      <p className="mt-4 text-[var(--dim)]">Add a piece before checkout.</p>
      <button onClick={() => go({ kind: "shop" })} className={`${btnPrimary} mt-8`}>EXPLORE COLLECTION</button>
    </main>
  );
  return (
    <main className="max-w-7xl mx-auto px-5 sm:px-6 py-10 sm:py-14 grid lg:grid-cols-5 gap-10">
      <form onSubmit={onSubmit} noValidate className="lg:col-span-3">
        <p className="label text-[var(--faint)]">WARDI / Checkout</p>
        <h1 className="font-bold uppercase tracking-tight text-5xl sm:text-6xl leading-none mt-3">Checkout</h1>
        <div className="mt-6 border border-[var(--border)] bg-[var(--surface)] p-4 text-sm leading-relaxed text-[var(--dim)]">
          <strong className="text-[var(--text)]">Launch checkout is not live yet.</strong> Pricing, Razorpay payments, GST invoicing and shipping rates are being configured. Register your details now and you'll get first access when payment opens — nothing is charged today.
        </div>
        <div className="mt-8 grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2"><label htmlFor="co-name" className={labelCls}>Full name</label><input id="co-name" autoComplete="name" value={form.name} onChange={set("name")} className={inputCls} /></div>
          <div><label htmlFor="co-email" className={labelCls}>Email</label><input id="co-email" type="email" autoComplete="email" value={form.email} onChange={set("email")} className={inputCls} /></div>
          <div><label htmlFor="co-phone" className={labelCls}>Mobile (10-digit)</label><input id="co-phone" inputMode="numeric" autoComplete="tel" value={form.phone} onChange={set("phone")} placeholder="98XXXXXXXX" className={inputCls} /></div>
          <div className="sm:col-span-2"><label htmlFor="co-address" className={labelCls}>Address</label><input id="co-address" autoComplete="street-address" value={form.address} onChange={set("address")} placeholder="Flat, street, landmark" className={inputCls} /></div>
          <div><label htmlFor="co-city" className={labelCls}>City</label><input id="co-city" autoComplete="address-level2" value={form.city} onChange={set("city")} className={inputCls} /></div>
          <div><label htmlFor="co-state" className={labelCls}>State</label><input id="co-state" autoComplete="address-level1" value={form.state} onChange={set("state")} className={inputCls} /></div>
          <div><label htmlFor="co-pin" className={labelCls}>PIN code</label><input id="co-pin" inputMode="numeric" autoComplete="postal-code" value={form.pinCode} onChange={set("pinCode")} placeholder="110001" className={inputCls} /></div>
          <div><label htmlFor="co-discount" className={labelCls}>Discount code</label>
            <div className="flex gap-2">
              <input id="co-discount" value={form.discount} onChange={set("discount")} placeholder="Optional" className={inputCls} />
              <button type="button" className="shrink-0 border border-[var(--border)] px-4 font-semibold tracking-[0.14em] text-[12px] hover:border-[var(--silver)]" onClick={() => setDiscountMsg(form.discount.trim() ? "Codes activate at launch checkout — nothing to apply today, and ₹0 is due." : "Enter a code first. Codes activate at launch checkout.")}>APPLY</button>
            </div>
            {discountMsg && <p role="status" className="mt-2 text-sm text-[var(--dim)]">{discountMsg}</p>}
          </div>
        </div>
        {err && <p role="alert" className="mt-4 text-sm font-medium text-red-300">{err}</p>}
        <button type="submit" disabled={submitM.isPending} className="mt-8 w-full sm:w-auto bg-[var(--bone)] text-[var(--ink)] font-semibold tracking-[0.18em] text-[13px] px-10 py-4 disabled:opacity-60">
          {submitM.isPending ? "SAVING…" : "REGISTER FOR LAUNCH CHECKOUT"}
        </button>
        <p className="mt-3 text-xs text-[var(--dim)]">Payment via Razorpay (UPI, cards, netbanking) activates with launch pricing. Order confirmation and tracking begin with live orders.</p>
      </form>
      <aside className="lg:col-span-2">
        <div className="bg-[var(--surface)] border border-[var(--border)] p-6">
          <h2 className="font-bold uppercase tracking-tight text-2xl">Order summary</h2>
          <div className="mt-4 divide-y divide-[var(--border)]">
            {bag.map((i) => { const p = ALL_PRODUCTS.find((x) => x.id === i.productId); return p ? (
              <div key={`${i.productId}-${i.size}-${i.colour}`} className="flex gap-3 py-3">
                <img src={p.img} alt="" className="w-12 h-14 object-cover border border-[var(--border)]" />
                <div className="flex-1 text-sm"><p className="font-semibold">{p.name}</p><p className="text-[var(--dim)]">{i.colour} · {i.size} · × {i.qty}</p></div>
                <span className="text-sm font-semibold">₹ —</span>
              </div>) : null; })}
          </div>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between"><dt>Subtotal</dt><dd className="font-semibold">At launch</dd></div>
            <div className="flex justify-between text-[var(--dim)]"><dt>Shipping</dt><dd>Configured at launch</dd></div>
            <div className="flex justify-between text-[var(--dim)]"><dt>GST</dt><dd>Included in launch pricing</dd></div>
            <div className="flex justify-between border-t border-[var(--border)] pt-3 text-base"><dt className="font-bold">Due today</dt><dd className="font-bold">₹0</dd></div>
          </dl>
        </div>
      </aside>
    </main>
  );
}

/* ---------- philosophy / account / info ---------- */
function Philosophy({ ctx }: { ctx: Ctx }) {
  return (
    <main>
      <section className="border-b border-[var(--border)]">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2">
          <div className="px-5 sm:px-6 lg:pr-12 py-14 sm:py-20 lg:py-28 flex flex-col justify-center order-2 lg:order-1">
            <p className="label text-[var(--dim)]">Our philosophy</p>
            <h1 className="font-bold uppercase leading-[0.92] tracking-tight text-[13vw] sm:text-7xl lg:text-[84px] mt-6">
              Discipline.<br />Dominance.<br />Purpose.
            </h1>
            <p className="label mt-7 text-[var(--silver)]">Be ruthless. Be WARDI.</p>
          </div>
          <figure className="relative order-1 lg:order-2 border-b lg:border-b-0 lg:border-l border-[var(--border)] bg-[var(--surface)]">
            <img src={joggerMain} alt="WARDI Baggy Jogger Prototype 01, front and back views in all black" className="w-full h-[48svh] lg:h-full object-cover object-[50%_20%]" />
            <figcaption className="absolute bottom-0 inset-x-0 px-4 py-3 bg-black/55 backdrop-blur-sm border-t border-white/10">
              <span className="text-[10px] font-semibold tracking-[0.26em]">WD-002 · BAGGY JOGGER — PROTOTYPE 01 · SEALED</span>
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-16 sm:py-20">
        <div className="grid lg:grid-cols-12 gap-8">
          <p className="lg:col-span-2 label text-[var(--faint)]">The standard</p>
          <div className="lg:col-span-10 space-y-14">
            {[
              ["Not just what you wear", "WARDI is not just what you wear, it's what you stand for. Engineered for the relentless. Built for those who lead in silence and let their standards speak. We don't follow comfort. We command it."],
              ["The idea", "People do not live in one category, so why should their clothing be limited to one? Training kit, streetwear and tactical utility have been kept apart. WARDI is being built in the space between them — athletic functionality, tactical design language, contemporary streetwear."],
              ["Black on black", "Minimal. Tactical. Ruthless. Tonal branding, the sharp W emblem, heavyweight fabric and metal hardware. WARDI is more than a brand — it is a standard, built for the few who refuse to blend in."],
              ["Where we are", "Prototype 01. Three pieces — compression tee, baggy jogger, cap — boarded, specified and pre-launch. INR pricing publishes when it is real, and checkout opens only when payments, GST invoicing and shipping are properly configured. No compromises. No excuses. Only standards."],
              ["Where it goes", "Apparel first. Then the ecosystem: performance tops, lifestyle essentials, community, WARDI Trials and WARDI Forge. Each phase has to earn the next. Earned, not given."],
            ].map(([a, b], i) => (
              <div key={a} className="grid sm:grid-cols-4 gap-3 border-t border-[var(--border)] pt-8 first:border-t-0 first:pt-0">
                <h2 className="font-cond font-bold uppercase text-2xl tracking-wide"><span className="label text-[var(--faint)] block mb-2">0{i + 1}</span>{a}</h2>
                <p className="sm:col-span-3 text-lg leading-relaxed text-[var(--dim)]">{b}</p>
              </div>
            ))}
            <div className="grid grid-cols-3 gap-px bg-[var(--border)] border border-[var(--border)]">
              {[
                { src: teeLogo, label: "Tonal logo print", alt: "Macro detail of the tonal WARDI logo print on the compression tee" },
                { src: joggerWlogo, label: "Reflective W logo", alt: "Reflective W logo patch on the baggy jogger" },
                { src: capClasp, label: "Metal clasp", alt: "Metal clasp engraved with the W emblem on the cap" },
              ].map((m) => (
                <figure key={m.label} className="bg-[var(--bg)]">
                  <img src={m.src} alt={m.alt} loading="lazy" className="w-full aspect-[4/3] object-cover" />
                  <figcaption className="px-3 py-2.5 text-[10px] font-semibold tracking-[0.2em] uppercase">{m.label}</figcaption>
                </figure>
              ))}
            </div>
            <button onClick={() => ctx.go({ kind: "shop" })} className={btnPrimary}>EXPLORE COLLECTION <IconArrow /></button>
          </div>
        </div>
      </section>
      <Newsletter />
    </main>
  );
}

function Account({ ctx }: { ctx: Ctx }) {
  const wished = ALL_PRODUCTS.filter((p) => ctx.wishlist.includes(p.id));
  const reg = load<{ reference: string; items: string; city: string; pinCode: string; at: string } | null>("wardi-registration", null);
  return (
    <main className="max-w-7xl mx-auto px-5 sm:px-6 py-10 sm:py-14">
      <p className="label text-[var(--faint)]">WARDI / Account</p>
      <h1 className="font-bold uppercase tracking-tight text-5xl sm:text-7xl leading-none mt-3">Your standard</h1>
      <p className="mt-4 text-[var(--dim)] max-w-xl leading-relaxed">Customer accounts open with launch checkout. Until then, your wishlist and launch registration live on this device.</p>
      {reg ? (
        <div className="mt-8 max-w-xl border border-[var(--border)] bg-[var(--surface)] p-6" role="status">
          <p className="label text-[var(--faint)]">Launch registration on this device</p>
          <p className="font-bold text-3xl mt-3 tracking-wide">{reg.reference}</p>
          <p className="text-sm text-[var(--dim)] mt-2">{reg.items}</p>
          <p className="text-sm text-[var(--dim)]">Deliver to {reg.city} · {reg.pinCode} · registered {new Date(reg.at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
        </div>
      ) : (
        <div className="mt-8 max-w-xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <p className="font-semibold">No launch registration on this device yet.</p>
          <p className="text-sm text-[var(--dim)] mt-1">Build a bag and register at checkout to hold your place for Prototype 01.</p>
          <button onClick={() => ctx.go({ kind: "shop" })} className={`${btnPrimary} mt-5`}>EXPLORE COLLECTION</button>
        </div>
      )}
      <section className="mt-16">
        <h2 className="font-bold uppercase tracking-tight text-3xl sm:text-4xl">Wishlist</h2>
        {wished.length ? (
          <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-12">{wished.map((p) => <ProductCard key={p.id} p={p} ctx={ctx} />)}</div>
        ) : <p className="mt-4 text-[var(--dim)]">Nothing saved yet. Tap the heart on any piece to keep it here.</p>}
      </section>
      <div className="mt-16 -mx-5 sm:-mx-6"><Newsletter /></div>
    </main>
  );
}

const INFO: Record<string, { title: string; body: string[] }> = {
  contact: { title: "Contact", body: ["WARDI is pre-launch and building in the open. Find us on Instagram at @wardixlabs — and join the formation on the homepage for launch updates, sizing and Prototype 01 access.", "Official contact email publishes here at launch. We won't list addresses that aren't monitored yet."] },
  faq: { title: "FAQs", body: ["When does WARDI launch? Prototype 01 is pre-launch. Join the formation for the date — we announce it when stock, pricing and checkout are genuinely ready.", "What will it cost? INR pricing publishes at launch, GST included. Nothing on this site invents a price before then.", "Can I order now? You can build a bag and register checkout interest. No payment is taken until Razorpay checkout opens.", "What are the pieces made of? Material and construction are sealed on the Prototype 01 boards until the launch reveal. Final production composition is confirmed and published before orders open.", "Is there a women's range? Not at launch. Prototype 01 is men's apparel and the cap; expansion follows validation."] },
  shipping: { title: "Shipping & returns", body: ["Shipping rates, delivery timelines, PIN-code serviceability and the returns/exchange policy publish when checkout opens, configured for India-first delivery.", "Until then no orders are taken and no delivery promises are made. Registered interest holders get the policy before anyone is asked to pay."] },
  privacy: { title: "Privacy policy", body: ["This site stores only what you give it: your email for the newsletter, and delivery details if you register checkout interest. Bag and wishlist live in your browser.", "Your details are used to notify you about launch and to prepare your order. They are not sold. A full privacy policy publishes with live checkout and payments."] },
  terms: { title: "Terms & conditions", body: ["WARDI is pre-launch. Product imagery is from the Prototype 01 specification boards; final photography, measurements and INR pricing publish before orders open. Board specifications are prototype specs, confirmed for production before sale.", "Registering checkout interest is not an order and takes no payment. Full terms of sale publish with live checkout."] },
  about: { title: "About WARDI", body: ["WARDI is an Indian premium performance-lifestyle brand in formation: athletic functionality, tactical design language and contemporary streetwear under one standard — discipline, dominance, purpose. Earned, not given.", "Prototype 01 is three all-black pieces: the compression tee, the baggy jogger and the cap. Apparel first, ecosystem later. See Our Philosophy for the full story."] },
};
function InfoPage({ page, go }: { page: string; go: (v: View) => void }) {
  const info = INFO[page];
  if (!info) return <NotFound go={go} />;
  return (
    <main className="max-w-3xl mx-auto px-5 sm:px-6 py-12 sm:py-16">
      <Logo className="w-36 h-auto" alt="WARDI® — Earned, not given." />
      <h1 className="font-bold uppercase tracking-tight text-5xl sm:text-6xl leading-none mt-4">{info.title}</h1>
      <div className="mt-8 space-y-5 text-lg leading-relaxed text-[var(--dim)]">
        {info.body.map((b) => <p key={b.slice(0, 24)}>{b}</p>)}
      </div>
      <button onClick={() => go({ kind: "shop" })} className={`${btnPrimary} mt-10`}>EXPLORE COLLECTION</button>
    </main>
  );
}

function NotFound({ go }: { go: (v: View) => void }) {
  return (
    <main className="max-w-2xl mx-auto px-5 py-20 text-center">
      <div className="flex justify-center"><Logo className="w-48 h-auto" alt="WARDI® — Earned, not given." /></div>
      <p className="label text-[var(--faint)] mt-10">404 · File not found</p>
      <h1 className="font-bold uppercase tracking-tight text-5xl sm:text-6xl leading-none mt-4">Nothing here.<br />Yet.</h1>
      <p className="mt-5 text-[var(--dim)]">This page is sealed, moved, or never existed. The standard is back this way.</p>
      <div className="mt-9 flex flex-wrap justify-center gap-3">
        <button onClick={() => go({ kind: "home" })} className={btnPrimary}>HOME</button>
        <button onClick={() => go({ kind: "shop" })} className={btnGhost}>SHOP PROTOTYPE 01</button>
      </div>
    </main>
  );
}

function Footer({ go }: { go: (v: View) => void }) {
  const col = (title: string, links: [string, View][]) => (
    <div>
      <h3 className="label text-[var(--faint)]">{title}</h3>
      <ul className="mt-4 space-y-1">
        {links.map(([label, v]) => <li key={label}><button onClick={() => go(v)} className="py-1.5 text-[15px] text-[var(--dim)] hover:text-[var(--text)]">{label}</button></li>)}
      </ul>
    </div>
  );
  return (
    <footer className="border-t border-[var(--border)] bg-black">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 py-14 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Logo className="w-64 sm:w-80 h-auto" alt="WARDI® — Earned, not given." />
          <p className="label mt-5 text-[var(--silver)]">Discipline. Dominance. Purpose.</p>
          <p className="mt-4 text-[var(--dim)] max-w-sm leading-relaxed">Premium performance-lifestyle apparel. Designed in India. Prototype 01 — pre-launch. Earned, not given.</p>
          <p className="mt-5 text-sm"><a href="https://www.instagram.com/wardixlabs" target="_blank" rel="noreferrer" className="font-semibold underline underline-offset-4 hover:text-[var(--silver)]">Instagram — @wardixlabs</a></p>
        </div>
        <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
          {col("Shop", [["All pieces", { kind: "shop" }], ["Compression Wear", { kind: "shop", category: "Compression Wear" }], ["Joggers", { kind: "shop", category: "Joggers" }], ["Accessories", { kind: "shop", category: "Accessories" }]])}
          {col("WARDI", [["Our Philosophy", { kind: "philosophy" }], ["About WARDI", { kind: "info", page: "about" }], ["Contact", { kind: "info", page: "contact" }], ["Account", { kind: "account" }]])}
          {col("Support", [["FAQs", { kind: "info", page: "faq" }], ["Shipping & Returns", { kind: "info", page: "shipping" }], ["Privacy Policy", { kind: "info", page: "privacy" }], ["Terms & Conditions", { kind: "info", page: "terms" }]])}
        </div>
      </div>
      <div className="border-t border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 py-5 pb-safe flex flex-wrap gap-3 justify-between text-[11px] tracking-[0.22em] uppercase text-[var(--faint)]">
          <span>© {new Date().getFullYear()} WARDI · wardi.in</span>
          <span>Be ruthless. Be WARDI.</span>
        </div>
      </div>
    </footer>
  );
}
