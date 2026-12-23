// Central public service & product catalogue for taitam-d.com.
// Source of truth: the Treatwell Connect menu captured 2026-08-18 (venue 287555),
// mirrored in the private repo solution-taitamd-shop-office
// (docs/reference/treatwell-catalog-2026-08-18.md). These prices are public on Treatwell.
//
// Rules baked in here:
// - `wasGbp` is the pre-discount price (struck through). `gbp` is what is charged now.
// - Never render a variant price as "from £X" (SITE philosophy: prices are fixed).
// - MEDICAL / aesthetic services are sold here as they are on Treatwell: name, price, time and a
//   Book button, under MEDICAL_NOTICE (18+, results vary, consultation first). Owner's order,
//   2026-12-24 (Q-KWS-212, A52): "bring it all back, and make the website match Treatwell". It
//   replaces the consultation-only listing of Q-LAW-046. Do not take prices or buttons off again.
//   One exception (and one check), waiting for the owner's own answer: Anti-Wrinkle Injections (botulinum toxin)
//   is a prescription-only medicine, and advertising one to the public is an offence (Human
//   Medicines Regulations 2012). So the site offers a "lines and wrinkles" consultation instead
//   of naming or pricing it. Asked on 2026-12-24 by KWEB. Treatwell's "Vitamin B&C injection" (15 min,
//   £60) is left out for the same reason until the shop says whether it contains B12, which is
//   prescription-only as an injection; "Vitamin Injections" at the same price covers it meanwhile.
// - Internal "NOT ON TREATWELL / NOT ON WIDGET" rows are excluded on purpose
//   (Bupa massages, internal body waxing, internal eyelash perming, free henna).

import { CATALOG_DATA } from "./services";

export type Price = { gbp: number; wasGbp?: number };

export type Variant = {
  /** The axis that distinguishes this option — a hair length or a person count.
   *  Omit for services whose only axis is duration (the duration then labels it). */
  option?: string;
  /** Treatment length in minutes. Drives the displayed duration and schema.org. */
  minutes: number;
  price: Price;
  /** The Treatwell service id this row maps to, once known. null until then. */
  treatwell_sku?: string | null;
};

export type Service = {
  name: string;
  variants: Variant[];
  /** One-line description, only for services whose name is not self-explanatory. */
  desc?: string;
  note?: string;
  featured?: boolean;
};

export type CatalogCategory = {
  slug: string;
  title: string;
  blurb: string;
  /** Header image path (public/). Literal so the orphan-asset check can see it. */
  image?: string;
  services: Service[];
};

export type Product = { name: string; gbp: number };

/** "45 min" · "1h" · "1h 30m" */
export function durationLabel(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

/** The short label shown on a variant row: the option, or its duration. */
export function variantLabel(v: Variant): string {
  return v.option ? `${v.option} · ${durationLabel(v.minutes)}` : durationLabel(v.minutes);
}

/** The specific line dropped into the WhatsApp enquiry, e.g.
 *  "Deep Tissue Massage — 60 min, £69" or
 *  "Ladies - Keratin Treatment — Long hair, £119". */
export function serviceEnquiryLabel(service: string, v: Variant): string {
  const axis = v.option ? v.option : durationLabel(v.minutes);
  return `${service} — ${axis}, £${v.price.gbp}`;
}

// The priced menu itself lives in data/services.json (lib/services.ts checks it; fields in
// data/SERVICES.md). What stays below in code is everything with a legal ruling attached.
export const CATALOG: CatalogCategory[] = CATALOG_DATA;


// ---------------------------------------------------------------------------
// Medical and aesthetic treatments, rendered with prices and Book buttons under MEDICAL_NOTICE.
// Names, prices and times follow Treatwell (A45: where they differ, Treatwell is right).
// ---------------------------------------------------------------------------
export const MEDICAL_NOTICE =
  "For clients aged 18 and over. Results vary from person to person. Every treatment begins with a consultation to assess suitability; microblading and tattoo removal start with a consultation and patch test. Our practitioner licence is displayed in the shop and can be inspected on your visit.";

export type MedicalCategory = CatalogCategory & {
  /** A row that asks for a consultation: no price. Only for what may not be advertised by name. */
  consultation?: { name: string; desc: string; message: string };
};

export const CATALOG_MEDICAL: MedicalCategory[] = [
  {
    slug: "injectables",
    title: "Cosmetic Injectables & Treatments",
    blurb: "Lip, cheek, nose and jawline treatments, PRP and vitamins. Consultation first.",
    services: [
      { name: "Lip Enhancement", variants: [{ minutes: 30, price: { gbp: 129 } }]},
      { name: "Lumi Eye Lifting and Wrinkle Correction", variants: [{ minutes: 30, price: { gbp: 129 } }]},
      { name: "Cheek and Under-Eye Shape Lifting", variants: [{ minutes: 60, price: { gbp: 299 } }]},
      { name: "Nose Enhancement", variants: [{ minutes: 30, price: { gbp: 129 } }]},
      { name: "Smile Line Lifting", variants: [{ minutes: 60, price: { gbp: 299 } }]},
      { name: "Chin and Jawline Strengthening", variants: [{ minutes: 30, price: { gbp: 129 } }]},
      { name: "PRP — Vampire Facial", variants: [{ minutes: 60, price: { gbp: 280 } }]},
      { name: "PRP — Hair Growth (Biotin)", variants: [{ minutes: 60, price: { gbp: 250 } }]},
      { name: "PRP — Hand or Neck Collagen Reboot", variants: [{ minutes: 60, price: { gbp: 250 } }]},
      { name: "Vitamin Injections", variants: [{ minutes: 10, price: { gbp: 60 } }]},
      { name: "IV Drip", variants: [{ minutes: 15, price: { gbp: 60 } }]},
      { name: "Intramuscular Injection (IM)", variants: [
        { option: "Biotin, skin and hair", minutes: 15, price: { gbp: 60 } },
        { option: "Glutathione, antioxidant", minutes: 15, price: { gbp: 60 } },
      ]},
    ],
    consultation: {
      name: "Lines and Wrinkles Consultation",
      desc: "Talk through the options for lines and wrinkles with our practitioner.",
      message: "Hi Taitam-D, I’d like to book a consultation about lines and wrinkles. Please share availability.",
    },
  },
  {
    slug: "hifu",
    title: "HIFU & Skin Treatments",
    blurb: "Non-surgical skin tightening and rejuvenation. Consultation first.",
    services: [
      { name: "HIFU — Full Face", variants: [{ minutes: 45, price: { gbp: 299, wasGbp: 349 } }]},
      { name: "HIFU — Face & Neck", variants: [{ minutes: 60, price: { gbp: 399, wasGbp: 449 } }]},
      { name: "HIFU — Abdomen", variants: [{ minutes: 30, price: { gbp: 249, wasGbp: 299 } }]},
      { name: "HIFU — Inner or Outer Thighs", variants: [{ minutes: 30, price: { gbp: 249, wasGbp: 299 } }]},
      { name: "HIFU — Upper Arms", variants: [{ minutes: 25, price: { gbp: 199, wasGbp: 249 } }]},
      { name: "3D Digital Skin Analysis", variants: [{ minutes: 15, price: { gbp: 40, wasGbp: 75 } }]},
      { name: "No-Needle Mesotherapy — Skin Reboot", variants: [{ minutes: 90, price: { gbp: 120 } }]},
      { name: "No-Needle Mesotherapy — Skin Reboot Package (buy 4, get 1 free)", variants: [{ minutes: 90, price: { gbp: 480 } }]},
    ],
  },
  {
    slug: "spmu",
    title: "Semi-Permanent Make-up",
    blurb: "Microblading and cosmetic tattooing for brows, eyeliner and lips. Consultation and patch test first.",
    services: [
      { name: "Microblading — Eyebrow", variants: [{ minutes: 90, price: { gbp: 199, wasGbp: 250 } }]},
      { name: "Microblading — Eyeliner", variants: [{ minutes: 90, price: { gbp: 199, wasGbp: 250 } }]},
      { name: "Microblading — Lip Liner", variants: [{ minutes: 90, price: { gbp: 249, wasGbp: 300 } }]},
      { name: "Microblading — Full Lip Colour", variants: [{ minutes: 90, price: { gbp: 299, wasGbp: 400 } }]},
      { name: "Microblading — Eyebrow + Eyeliner", variants: [{ minutes: 90, price: { gbp: 369, wasGbp: 500 } }]},
      { name: "Microblading Top-Up (within 3 months)", variants: [{ minutes: 45, price: { gbp: 60 } }]},
      { name: "Semi-Permanent Make-up — Eyebrows", variants: [{ minutes: 90, price: { gbp: 199, wasGbp: 299 } }]},
      { name: "Semi-Permanent Make-up — Eyeliner", variants: [{ minutes: 90, price: { gbp: 199, wasGbp: 299 } }]},
      { name: "Semi-Permanent Make-up — Lip Colour", variants: [{ minutes: 90, price: { gbp: 199, wasGbp: 399 } }]},
      { name: "Patch Test", variants: [{ minutes: 5, price: { gbp: 5 } }]},
    ],
  },
  {
    slug: "tattoo-removal",
    title: "Tattoo Removal",
    blurb: "Laser tattoo removal. Consultation and patch test before any session.",
    services: [
      { name: "Tattoo Removal", variants: [
        { option: "Small", minutes: 60, price: { gbp: 49 } },
        { option: "Medium", minutes: 60, price: { gbp: 99 } },
        { option: "Large", minutes: 60, price: { gbp: 199 } },
      ]},
    ],
  },
];

/** Retail products available in the shop. */
export const PRODUCTS: Product[] = [
  { name: "Aloe Vera Hand Cream", gbp: 4 },
  { name: "Organic Herbal Balm", gbp: 5 },
  { name: "Organic Tea", gbp: 5 },
];
