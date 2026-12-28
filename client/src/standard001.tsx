import { useState } from "react";
import { STANDARD } from "./catalog";

/* THE STANDARD 001 — exclusive performance release landing page.
   Concept imagery only (labelled as such throughout). Price, release date
   and availability are placeholders until confirmed; fabric figures are
   development targets. Purchasing is not enabled: the CTAs reuse the
   existing bag + launch registration (₹0 due, nothing charged). */

type Props = {
  addToBag: (size: string) => void;
  register: (size: string) => void;
  wished: boolean;
  toggleWish: () => void;
  toast: (s: string) => void;
};

const CONCEPT = "Concept imagery — final product photography to come";
const g = STANDARD.gallery;

function scrollId(id: string) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById(id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
}

export function Standard001({ addToBag, register, wished, toggleWish, toast }: Props) {
  const [idx, setIdx] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [size, setSize] = useState("");
  const [err, setErr] = useState("");
  const [guide, setGuide] = useState(false);
  const v = g[idx] ?? g[0]!;
  const needSize = () => {
    if (!size) { setErr("Select a size first."); toast("Select a size first."); scrollId("std-size"); return true; }
    setErr(""); return false;
  };

  return (
    <main className="bg-[#151719] text-[#EAE8E2] overflow-x-clip pb-24 lg:pb-0">
      {/* 01 — hero reveal */}
      <section className="relative min-h-[92svh] flex flex-col justify-end overflow-hidden">
        <img src={g[0]!.src} alt={g[0]!.alt} fetchPriority="high" className="absolute inset-0 w-full h-full object-cover object-[50%_18%] opacity-90" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#151719] via-[#151719]/35 to-black/30" aria-hidden="true" />
        <div className="relative max-w-7xl mx-auto w-full px-5 sm:px-6 pt-40 pb-14">
          <p className="label text-[#A49B89]">WARDI · Exclusive Performance Release 001</p>
          <h1 className="font-bold uppercase leading-[0.9] tracking-tight text-[15vw] sm:text-8xl lg:text-9xl mt-5">The<br />Standard 001</h1>
          <p className="label mt-6 text-[#EAE8E2]">Obsidian — full-sleeve performance compression</p>
          <p className="mt-4 text-lg text-[#c9c6bd] max-w-xl">One standard. No compromises.<br />Engineered for movement. Defined by discipline. Built to be earned.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button onClick={() => scrollId("std-product")} className="bg-[#EAE8E2] text-[#151719] font-semibold tracking-[0.18em] text-[13px] px-7 py-4 hover:bg-white">EXPLORE THE DROP</button>
            <button onClick={() => scrollId("std-design")} className="border border-[#A49B89]/60 font-semibold tracking-[0.18em] text-[13px] px-7 py-4 hover:border-[#A49B89]">DISCOVER THE DESIGN</button>
          </div>
          <p className="mt-8 text-[11px] tracking-[0.2em] uppercase text-[#A49B89]">{CONCEPT} · Earned, not given.</p>
        </div>
      </section>

      {/* 02 — introduction */}
      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-16 sm:py-24 grid lg:grid-cols-12 gap-10">
        <p className="lg:col-span-2 label text-[#A49B89]">01 / The release</p>
        <div className="lg:col-span-6">
          <h2 className="font-bold uppercase leading-[0.95] tracking-tight text-4xl sm:text-6xl">Redefining<br />the standard.</h2>
          <p className="mt-6 text-lg leading-relaxed text-[#c9c6bd] max-w-xl">{STANDARD.desc}</p>
          <p className="mt-5 text-[#9d9a92] leading-relaxed max-w-xl">Deep technical black with tonal graphite detailing. Anatomical athletic construction, tactical precision, contemporary luxury — disciplined, confident, understated.</p>
        </div>
        <figure className="lg:col-span-4">
          <img src={g[1]!.src} alt={g[1]!.alt} loading="lazy" className="w-full aspect-[4/5] object-cover object-[50%_15%] border border-[#393B3D]" />
          <figcaption className="mt-3 text-[11px] tracking-[0.2em] uppercase text-[#A49B89]">Back — spine architecture · {CONCEPT}</figcaption>
        </figure>
      </section>

      {/* 03 — product view */}
      <section id="std-product" className="border-y border-[#393B3D] bg-[#202224]/60 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 py-16 sm:py-24 grid lg:grid-cols-2 gap-12 min-w-0">
          <div className="min-w-0">
            <p className="label text-[#A49B89]">02 / Product view</p>
            <div className="relative mt-6 border border-[#393B3D] bg-[#151719]">
              <button onClick={() => setZoom(true)} aria-label={`Zoom ${v.label} view`} className="block w-full cursor-zoom-in">
                <img key={v.src} src={v.src} alt={v.alt} className="w-full h-auto max-h-[76svh] object-contain" />
              </button>
              <span className="absolute top-3 left-3 bg-black/70 border border-white/15 text-[10px] font-semibold tracking-[0.2em] px-2.5 py-1.5">001 · OBSIDIAN</span>
              <span className="absolute bottom-3 right-3 bg-black/70 border border-white/15 text-[10px] font-semibold tracking-[0.2em] px-2.5 py-1.5">{v.label.toUpperCase()} — TAP TO ZOOM</span>
            </div>
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1 max-w-full" role="group" aria-label="THE STANDARD 001 views">
              {g.map((x, i) => (
                <button key={x.label} aria-pressed={idx === i} aria-label={`${x.label} view`} onClick={() => setIdx(i)} className={`shrink-0 w-24 border ${idx === i ? "border-[#A49B89]" : "border-[#393B3D]"}`}>
                  <img src={x.src} alt="" className="w-full aspect-[4/3] object-cover" />
                  <span className="block text-[9px] font-semibold tracking-[0.12em] uppercase py-1.5 px-1">{x.label}</span>
                </button>
              ))}
            </div>
            <div className="mt-4 flex gap-2" role="group" aria-label="Front or back">
              <button aria-pressed={idx === 0} onClick={() => setIdx(0)} className={`flex-1 py-3.5 text-[12px] font-semibold tracking-[0.22em] border ${idx === 0 ? "bg-[#EAE8E2] text-[#151719] border-[#EAE8E2]" : "border-[#393B3D]"}`}>FRONT</button>
              <button aria-pressed={idx === 1} onClick={() => setIdx(1)} className={`flex-1 py-3.5 text-[12px] font-semibold tracking-[0.22em] border ${idx === 1 ? "bg-[#EAE8E2] text-[#151719] border-[#EAE8E2]" : "border-[#393B3D]"}`}>BACK</button>
            </div>
            <p className="mt-4 text-xs text-[#9d9a92]">{CONCEPT}. Renders show the design intent; the physical garment is photographed before orders open.</p>
          </div>

          {/* 06 — product information */}
          <div className="min-w-0">
            <p className="label text-[#A49B89]">Exclusive Performance Release 001</p>
            <h2 className="font-bold uppercase leading-[0.95] tracking-tight text-4xl sm:text-6xl mt-4">The Standard 001 — Obsidian</h2>
            <p className="mt-5 text-xl"><span className="font-bold">₹ —</span> <span className="text-sm text-[#9d9a92]">Price to be confirmed · nothing is charged today</span></p>
            <dl className="mt-8 border border-[#393B3D] divide-y divide-[#393B3D]">
              {[["Product", "THE STANDARD 001 — OBSIDIAN"], ["Brand", "WARDI"], ["Category", "Performance Compression"], ["Fit", "Athletic Compression"], ["Sleeve", "Full Sleeve"], ["Neck", "Crew Neck"], ["Colour", "Obsidian Black"], ["Sizes", "XS / S / M / L / XL / XXL (subject to confirmed production availability)"], ["Price", "[INSERT CONFIRMED PRICE]"], ["Availability", "[INSERT ACTUAL INVENTORY STATUS]"], ["Release date", "[INSERT CONFIRMED DATE]"]].map(([k, val]) => (
                <div key={k} className="grid grid-cols-[130px_1fr] gap-4 px-4 py-3">
                  <dt className="text-[10px] font-semibold tracking-[0.26em] uppercase text-[#A49B89] pt-0.5">{k}</dt>
                  <dd className="text-sm font-medium break-words">{val}</dd>
                </div>
              ))}
            </dl>
            <div id="std-size" className="mt-8 scroll-mt-32">
              <div className="flex items-center justify-between gap-3">
                <p className="label">Size{size ? ` — ${size}` : " — select one"}</p>
                <button onClick={() => setGuide(true)} className="text-sm font-semibold underline underline-offset-4 py-2">Size guide</button>
              </div>
              <div className="mt-3 grid grid-cols-6 gap-2" role="group" aria-label="Select size">
                {STANDARD.sizes.map((s) => (
                  <button key={s} aria-pressed={size === s} onClick={() => { setSize(s); setErr(""); }} className={`py-3.5 text-sm font-semibold border ${size === s ? "bg-[#EAE8E2] text-[#151719] border-[#EAE8E2]" : "border-[#393B3D] hover:border-[#A49B89]"}`}>{s}</button>
                ))}
              </div>
              {err && <p role="alert" className="mt-2 text-sm font-medium text-red-300">{err}</p>}
              <p className="mt-3 text-xs text-[#9d9a92]">Colourway: Obsidian Black — deep technical black, tonal graphite detailing.</p>
            </div>
            <div className="mt-6 hidden lg:flex gap-3">
              <button onClick={() => { if (!needSize()) register(size); }} className="flex-1 bg-[#EAE8E2] text-[#151719] font-semibold tracking-[0.18em] text-[13px] py-4 hover:bg-white">REGISTER INTEREST</button>
              <button onClick={() => { if (!needSize()) addToBag(size); }} className="flex-1 border border-[#A49B89]/70 font-semibold tracking-[0.18em] text-[13px] py-4 hover:border-[#A49B89]">ADD TO BAG</button>
              <button aria-label={wished ? "Remove THE STANDARD 001 from wishlist" : "Save THE STANDARD 001 to wishlist"} aria-pressed={wished} onClick={toggleWish} className="border border-[#393B3D] px-4 text-lg">{wished ? "♥" : "♡"}</button>
            </div>
            <p className="mt-4 text-sm text-[#9d9a92] leading-relaxed">Purchasing opens only when the product, pricing, inventory and checkout are confirmed. Registering interest holds your place — ₹0 due, no payment taken.</p>
            <div className="mt-8 divide-y divide-[#393B3D] border-y border-[#393B3D]">
              {[
                ["Product description", STANDARD.desc + " Front: anatomical chest and torso panels, sculpted shoulder panels, minimal branding. Back: spine-inspired central construction with symmetrical upper-back panels. Sleeves: anatomical upper-arm panels, articulated elbows, tapered forearms, stretch cuffs."],
                ["Fabric & care — development targets", STANDARD.material + " Four-way stretch, matte technical finish, moisture-management development, stretch recovery. These are sampling targets, not independently tested claims or certifications. Care instructions ship with the garment and publish here at launch."],
                ["Fit & sizing", STANDARD.fit],
                ["Shipping & returns", "India-wide shipping, rates, GST invoicing and returns policy publish when checkout opens. No orders or payments are taken before then."],
              ].map(([a, b]) => (
                <details key={a} className="group">
                  <summary className="py-4 font-cond font-bold uppercase text-xl tracking-wide cursor-pointer list-none flex justify-between items-center gap-3">{a}<span aria-hidden="true" className="text-[#A49B89] group-open:rotate-45 transition-transform text-2xl leading-none">+</span></summary>
                  <p className="pb-5 text-[#c9c6bd] leading-relaxed">{b}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 04 — the details */}
      <section id="std-design" className="max-w-7xl mx-auto px-5 sm:px-6 py-16 sm:py-24 scroll-mt-20">
        <p className="label text-[#A49B89]">03 / The details</p>
        <h2 className="font-bold uppercase leading-[0.95] tracking-tight text-4xl sm:text-6xl mt-4">Precision in<br />every line.</h2>
        <div className="mt-12 grid sm:grid-cols-2 gap-px bg-[#393B3D] border border-[#393B3D]">
          {[
            [g[0]!, "Anatomical construction", "Designed around the body's natural movement and structure."],
            [g[2]!, "Signature identity", "Recognisable by design. Defined by identity. Raised gunmetal-grey embroidery on the upper shoulder/trap — no oversized chest logo."],
            [g[3]!, "Spine-inspired architecture", "Precision in every line. Central back construction, symmetrical panel geometry."],
            [g[4]!, "Performance engineering", "Built to move. Designed to endure. Articulated sleeves, stretch cuffs, technical construction."],
          ].map(([im, t, d]) => (
            <figure key={t as string} className="bg-[#151719]">
              <img src={(im as typeof g[0]).src} alt={(im as typeof g[0]).alt} loading="lazy" className="w-full aspect-[4/3] object-cover object-[50%_25%]" />
              <figcaption className="p-6">
                <p className="font-cond font-bold uppercase text-2xl tracking-wide">{t as string}</p>
                <p className="mt-2 text-[#c9c6bd] leading-relaxed">{d as string}</p>
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="mt-4 text-xs text-[#9d9a92]">{CONCEPT}.</p>
      </section>

      {/* 05 — material & performance */}
      <section className="border-y border-[#393B3D] bg-[#202224]/60">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 py-16 sm:py-24 grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <p className="label text-[#A49B89]">04 / Material & performance</p>
            <h2 className="font-bold uppercase leading-[0.95] tracking-tight text-4xl sm:text-5xl mt-4">Engineered,<br />not decorated.</h2>
            <p className="mt-6 text-[#c9c6bd] leading-relaxed max-w-md">Fabric development targets — stated as targets until production is confirmed and measured. No tested-performance or certification claims are made before they are earned.</p>
          </div>
          <ul className="lg:col-span-7 divide-y divide-[#393B3D] border-y border-[#393B3D] self-start">
            {[
              ["Knit", "Nylon/elastane performance knit — development target"],
              ["Composition target", "75–80% nylon / 20–25% elastane"],
              ["Weight target", "200–230 GSM sampling target"],
              ["Stretch", "Four-way stretch, stretch-compatible construction"],
              ["Finish", "Matte technical finish"],
              ["Moisture", "Moisture-management development"],
              ["Fit", "Anatomical compression fit"],
            ].map(([k, val]) => (
              <li key={k} className="grid grid-cols-[150px_1fr] sm:grid-cols-[220px_1fr] gap-4 py-4">
                <span className="label text-[#A49B89]">{k}</span><span className="font-medium">{val}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 07 — exclusive drop experience */}
      <section className="max-w-7xl mx-auto px-5 sm:px-6 py-16 sm:py-24 grid lg:grid-cols-12 gap-10">
        <p className="lg:col-span-2 label text-[#A49B89]">05 / The drop</p>
        <div className="lg:col-span-10">
          <h2 className="font-bold uppercase leading-[0.95] tracking-tight text-4xl sm:text-6xl">Not made to follow.<br />Built to set the standard.</h2>
          <p className="mt-6 text-lg leading-relaxed text-[#c9c6bd] max-w-2xl">THE STANDARD 001 is the first physical expression of WARDI's identity — one piece, held to one standard, released as Exclusive Performance Release 001. Not just a compression tee: the beginning of something bigger.</p>
          <div className="mt-12 grid sm:grid-cols-3 gap-px bg-[#393B3D] border border-[#393B3D]">
            {[["Release", "Exclusive Performance Release 001"], ["Numbering", "[NUMBERING — TO BE CONFIRMED]"], ["Packaging", "[PREMIUM PACKAGING — TO BE REVEALED]"]].map(([k, val]) => (
              <div key={k} className="bg-[#151719] p-6">
                <p className="label text-[#A49B89]">{k}</p>
                <p className="font-cond font-bold uppercase text-xl tracking-wide mt-3">{val}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm text-[#9d9a92]">Production quantity, numbering and release date publish when they are real — no scarcity is claimed before then.</p>
        </div>
      </section>

      {/* 08 — final statement */}
      <section className="relative border-t border-[#393B3D] overflow-hidden">
        <img src={g[1]!.src} alt="" aria-hidden="true" loading="lazy" className="absolute inset-0 w-full h-full object-cover object-[50%_20%] opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#151719] via-black/50 to-black/40" aria-hidden="true" />
        <div className="relative max-w-7xl mx-auto px-5 sm:px-6 py-28 sm:py-40 text-center">
          <p className="label text-[#A49B89]">WARDI · The Standard 001</p>
          <h2 className="font-bold uppercase leading-[0.92] tracking-tight text-[13vw] sm:text-8xl mt-6">Earned,<br />not given.</h2>
          <p className="mt-6 text-lg text-[#c9c6bd]">The standard is not something you claim. It's something you earn.</p>
          <button onClick={() => scrollId("std-product")} className="mt-10 bg-[#EAE8E2] text-[#151719] font-semibold tracking-[0.18em] text-[13px] px-8 py-4 hover:bg-white">EXPERIENCE THE STANDARD</button>
          <p className="mt-10 text-[11px] tracking-[0.2em] uppercase text-[#A49B89]">{CONCEPT}</p>
        </div>
      </section>

      {/* sticky mobile CTA */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 w-full bg-[#151719] border-t border-[#393B3D] px-4 pt-3 pb-safe">
        <div className="flex gap-2">
          <button onClick={() => { if (!needSize()) register(size); }} className="flex-1 bg-[#EAE8E2] text-[#151719] font-semibold tracking-[0.16em] text-[13px] py-4">REGISTER INTEREST{size ? ` · ${size}` : ""}</button>
          <button aria-label={wished ? "Remove THE STANDARD 001 from wishlist" : "Save THE STANDARD 001 to wishlist"} aria-pressed={wished} onClick={toggleWish} className="border border-[#393B3D] px-4 text-lg">{wished ? "♥" : "♡"}</button>
        </div>
      </div>

      {zoom && (
        <div className="fixed inset-0 z-[60] bg-black/95 overflow-auto" role="dialog" aria-label={`Zoomed ${v.label} view`} onClick={() => setZoom(false)}>
          <button className="fixed top-4 right-4 z-10 border border-white/25 bg-black/70 px-4 py-2.5 text-[12px] font-semibold tracking-[0.2em]" aria-label="Close zoom">CLOSE ✕</button>
          <img src={v.src} alt={v.alt} className="w-full max-w-4xl mx-auto h-auto" />
          <p className="text-center text-[11px] tracking-[0.2em] uppercase text-[#A49B89] py-5">{v.label} · {CONCEPT}</p>
        </div>
      )}
      {guide && (
        <div className="fixed inset-0 z-[60] bg-black/70 flex items-end sm:items-center justify-center" role="dialog" aria-label="Size guide">
          <div className="bg-[#151719] border border-[#393B3D] w-full max-w-lg p-6 pb-safe max-h-[90svh] overflow-y-auto">
            <div className="flex items-center justify-between"><h3 className="font-bold uppercase tracking-tight text-2xl">Size guide</h3>
              <button className="p-2" aria-label="Close size guide" onClick={() => setGuide(false)}>✕</button></div>
            <p className="mt-4 text-[#c9c6bd] leading-relaxed">Sizes XS–XXL, subject to confirmed production availability. {STANDARD.fit}</p>
            <p className="mt-4 text-sm text-[#9d9a92] leading-relaxed">Athletic compression is a second-skin fit — between sizes, size up for a regular training fit. Confirm against the published chart before paying anything.</p>
          </div>
        </div>
      )}
    </main>
  );
}
