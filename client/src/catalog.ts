import teeMain from "./assets/tee-main.webp";
import teeFront from "./assets/tee-front.webp";
import teeSide from "./assets/tee-side.webp";
import teeBack from "./assets/tee-back.webp";
import teeFabric from "./assets/tee-fabric.webp";
import teeLabel from "./assets/tee-label.webp";
import teeLogo from "./assets/tee-logo.webp";
import teeSeams from "./assets/tee-seams.webp";
import teeWoven from "./assets/tee-woven.webp";
import joggerMain from "./assets/jogger-main.webp";
import joggerFront from "./assets/jogger-front.webp";
import joggerSide from "./assets/jogger-side.webp";
import joggerBack from "./assets/jogger-back.webp";
import joggerAction from "./assets/jogger-action.webp";
import joggerFabric from "./assets/jogger-fabric.webp";
import joggerDrawcord from "./assets/jogger-drawcord.webp";
import joggerZip from "./assets/jogger-zip.webp";
import joggerWlogo from "./assets/jogger-wlogo.webp";
import joggerWoven from "./assets/jogger-woven.webp";
import capMain from "./assets/cap-main.webp";
import capFront from "./assets/cap-front.webp";
import capSide from "./assets/cap-side.webp";
import capBack from "./assets/cap-back.webp";
import capInside from "./assets/cap-inside.webp";
import capEmbroidery from "./assets/cap-embroidery.webp";
import capClasp from "./assets/cap-clasp.webp";

/* ---------- catalogue: Prototype 01, pre-launch. Specs are the board-supplied
   prototype specs; INR prices are announced at launch, never invented. ---------- */
export type GalleryView = { src: string; label: string; alt: string };
export type Product = {
  id: string; code: string; name: string; category: string; img: string; alt: string;
  gallery: GalleryView[];
  colours: { name: string; hex: string }[]; sizes: string[]; stage: string;
  tagline: string; desc: string; details: string[]; material: string; fit: string;
};
const SIZES = ["S", "M", "L", "XL", "XXL"];
const ALL_BLACK = [{ name: "All Black", hex: "#101011" }];
export const PRODUCTS: Product[] = [
  {
    id: "compression-01", code: "WD-001", name: "Compression T-Shirt", category: "Compression Wear",
    img: teeMain,
    alt: "WARDI Compression T-Shirt Prototype 01 in all black with tonal WARDI chest print and W emblem on the sleeve",
    gallery: [
      { src: teeMain, label: "Main", alt: "WARDI Compression T-Shirt Prototype 01, three-quarter front view, tonal chest print and sleeve W emblem" },
      { src: teeFront, label: "Front", alt: "Front view of the all-black WARDI compression tee with tonal WARDI chest print" },
      { src: teeSide, label: "Side", alt: "Side view of the WARDI compression tee showing the W emblem on the sleeve" },
      { src: teeBack, label: "Back", alt: "Back view of the WARDI compression tee with W emblem at the neck and vertical spine text" },
      { src: teeFabric, label: "Fabric", alt: "Macro detail of the premium performance fabric" },
      { src: teeLabel, label: "Inner label", alt: "Heat-sealed inner neck label with WARDI and W emblems" },
      { src: teeLogo, label: "Logo print", alt: "Macro detail of the tonal premium WARDI logo print" },
      { src: teeSeams, label: "Seams", alt: "Macro detail of flatlock seams" },
      { src: teeWoven, label: "Woven label", alt: "Minimal woven WARDI label at the hem" },
    ],
    colours: ALL_BLACK, sizes: SIZES, stage: "Prototype 01 · hero piece",
    tagline: "Not just a tee. It's your second skin. Built for more.",
    desc: "Engineered for performance. Built to move. The WARDI compression tee is designed to support your grind with a second-skin fit — enhancing strength, endurance and focus in every rep. Tonal WARDI chest print, W emblem on the sleeve, nothing that doesn't earn its place.",
    details: [
      "4-way stretch — maximum mobility in every direction",
      "Moisture wicking — keeps you dry and focused",
      "Muscle support — compression fit to enhance performance and reduce fatigue",
      "Flatlock seams — minimise chafing, maximise comfort",
      "Lightweight — feels like a second skin",
      "Heat-sealed inner label · premium logo print · minimal woven label",
    ],
    material: "Sealed until launch.",
    fit: "Compression fit, second-skin feel. Size up for a regular training fit. Final measurements publish with the size chart at launch.",
  },
  {
    id: "jogger-01", code: "WD-002", name: "Baggy Jogger", category: "Joggers",
    img: joggerMain,
    alt: "WARDI Baggy Jogger Prototype 01 in all black, front and back views, wide-leg silhouette with tonal WARDI print",
    gallery: [
      { src: joggerMain, label: "Main", alt: "WARDI Baggy Jogger Prototype 01 front and back, baggy wide-leg fit in all black" },
      { src: joggerFront, label: "Front", alt: "Front view of the baggy wide-leg jogger worn with hands in pockets" },
      { src: joggerSide, label: "Side", alt: "Side view of the baggy jogger showing the wide leg and tonal W emblem" },
      { src: joggerBack, label: "Back", alt: "Back view of the baggy jogger with hidden zip pocket" },
      { src: joggerAction, label: "In motion", alt: "The baggy jogger worn in motion against a concrete wall — built to move, made to lead" },
      { src: joggerFabric, label: "Fabric", alt: "Macro detail of the heavyweight fabric" },
      { src: joggerDrawcord, label: "Drawcord", alt: "Premium drawcord with metal tips at the waistband" },
      { src: joggerZip, label: "Zip pocket", alt: "Hidden zip pocket detail" },
      { src: joggerWlogo, label: "W logo", alt: "Reflective W logo patch detail" },
      { src: joggerWoven, label: "Woven label", alt: "Premium woven WARDI label detail" },
    ],
    colours: ALL_BLACK, sizes: SIZES, stage: "Prototype 01 · launch range",
    tagline: "Built to move. Made to lead.",
    desc: "WARDI is not just what you wear, it's what you stand for. Engineered for the relentless — a baggy dominant silhouette in heavyweight fabric, built for those who lead in silence and let their standards speak. We don't follow comfort. We command it.",
    details: [
      "Premium heavyweight fabric for structure, durability and all-day comfort",
      "Baggy dominant fit — relaxed through hip and thigh, wide leg opening, powerful silhouette",
      "Tactical pockets — dual side pockets and hidden zip pocket for secure storage",
      "Adjustable waist — elastic waistband with internal drawcord, metal tips",
      "Reinforced details — bar-tacked stress points and premium hardware built to endure",
      "Woven branding — reflective W logo and premium woven label, subtle yet bold",
    ],
    material: "Sealed until launch.",
    fit: "Baggy fit, wide leg. Relaxed through hip and thigh. Final measurements publish with the size chart at launch.",
  },
  {
    id: "cap-01", code: "WD-003", name: "WARDI Cap", category: "Accessories",
    img: capMain,
    alt: "WARDI Cap Prototype 01 in all black with 3D embroidered tonal WARDI front logo and W emblem on the side",
    gallery: [
      { src: capMain, label: "Main", alt: "WARDI Cap Prototype 01 three-quarter view, 3D embroidered tonal front logo and side W emblem" },
      { src: capFront, label: "Front", alt: "Front view of the structured all-black cap with embroidered WARDI logo" },
      { src: capSide, label: "Side", alt: "Side view of the cap showing tonal side embroidery and W emblem" },
      { src: capBack, label: "Back", alt: "Back view of the cap with adjustable strap and metal clasp" },
      { src: capInside, label: "Inside", alt: "Inside of the cap showing internal branded taping" },
      { src: capEmbroidery, label: "Embroidery", alt: "Macro detail of the 3D embroidered WARDI front logo" },
      { src: capClasp, label: "Clasp", alt: "Adjustable metal clasp engraved with the W emblem" },
    ],
    colours: ALL_BLACK, sizes: ["One size"], stage: "Prototype 01 · launch range",
    tagline: "Minimal. Tactical. Ruthless.",
    desc: "The WARDI cap represents discipline, strength and silent dominance. 3D embroidered tonal front logo, W emblem at the side, metal clasp at the back. Built for those who lead in silence and let their standards speak.",
    details: [
      "Premium structured panels",
      "3D embroidered front logo — tonal, black on black",
      "Side tonal embroidery — W emblem",
      "Adjustable metal clasp with W emblem",
      "Internal branded taping",
      "Structured fit",
    ],
    material: "Sealed until launch.",
    fit: "Structured fit, adjustable metal clasp. One size.",
  },
];
export const CATEGORIES = ["All", "Compression Wear", "Joggers", "Accessories", "Performance T-Shirts", "Lifestyle Essentials"];
export const FUTURE = [
  { name: "Performance T-Shirts", note: "In development" },
  { name: "Lifestyle Essentials", note: "Later phase" },
  { name: "WARDI Trials / Forge", note: "Community experiences — long-term vision" },
];


/* ---------- THE STANDARD 001 — exclusive performance release.
   Concept imagery only; price/date/availability are placeholders until
   confirmed. Fabric figures are development targets, not confirmed specs. */
import stdFront from "./assets/std001-front.webp";
import stdBack from "./assets/std001-back.webp";
import stdInsignia from "./assets/std001-insignia.webp";
import stdSpine from "./assets/std001-spine.webp";
import stdSleeve from "./assets/std001-sleeve.webp";
export const STANDARD: Product = {
  id: "standard-001", code: "001", name: "THE STANDARD 001 — OBSIDIAN", category: "Performance Compression",
  img: stdFront,
  alt: "Concept render of THE STANDARD 001 obsidian full-sleeve performance compression tee, front view with anatomical panels and gunmetal W insignia on the shoulder",
  gallery: [
    { src: stdFront, label: "Front", alt: "Concept render, front view: obsidian full-sleeve compression tee with anatomical chest panels and raised gunmetal W insignia on the upper shoulder" },
    { src: stdBack, label: "Back", alt: "Concept render, back view: spine-inspired central construction, symmetrical upper-back panels and subtle WARDI branding beneath the rear neckline" },
    { src: stdInsignia, label: "Insignia", alt: "Concept close-up of the raised gunmetal-grey W insignia on the upper shoulder and trap area" },
    { src: stdSpine, label: "Spine", alt: "Concept close-up of the spine-inspired central back construction and symmetrical panel geometry" },
    { src: stdSleeve, label: "Sleeve", alt: "Concept close-up of the anatomical sleeve panels, articulated elbow, tapered forearm and stretch cuff" },
  ],
  colours: [{ name: "Obsidian Black", hex: "#151719" }],
  sizes: ["XS", "S", "M", "L", "XL", "XXL"],
  stage: "Exclusive Performance Release 001",
  tagline: "One standard. No compromises.",
  desc: "THE STANDARD 001 is the first expression of WARDI's performance design philosophy. Built around anatomical construction, technical precision and disciplined detailing, it brings together the functionality of performance apparel and the identity of contemporary tactical design.",
  details: [
    "Anatomical chest, torso and shoulder panel construction",
    "Raised gunmetal-grey W insignia on the upper shoulder/trap",
    "Spine-inspired central back construction",
    "Articulated elbow, tapered forearm, stretch cuffs",
    "Structured crew neckline, athletic second-skin fit",
  ],
  material: "Development target: nylon/elastane performance knit (75–80% nylon, 20–25% elastane), 200–230 GSM sampling target. Targets, not confirmed production specifications.",
  fit: "Athletic compression, second-skin fit. Sizes XS–XXL subject to confirmed production availability. Final measurements publish with production samples — no numbers are printed before they are measured.",
};
export const ALL_PRODUCTS: Product[] = [...PRODUCTS, STANDARD];
