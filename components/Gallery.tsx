"use client";

import Image from "next/image";
import Link from "next/link";
import { copyText } from "@/lib/copy";
import { photo } from "@/lib/photos";
import { motion } from "framer-motion";
import Reveal from "./Reveal";
import { SITE } from "@/lib/site";
import { buildWhatsAppLink, SOURCE_GIFT } from "@/lib/whatsapp";
import { ArrowUpRight } from "lucide-react";

type Tile = {
  src: string;
  alt: string;
  kicker: string;
  title: string;
  href: string;
  external?: boolean;
  variant: "hero" | "a" | "b" | "c" | "d" | "e";
};

const TILES: Tile[] = [
  // Row 1: 7 | 5
  {
    variant: "hero",
    src: photo("home.gallery.1").src,
    alt: photo("home.gallery.1").alt,
    kicker: copyText("home.gallery.1.kicker"),
    title: copyText("home.gallery.1.title"),
    href: "/services",
  },
  {
    variant: "a",
    src: photo("home.gallery.2").src,
    alt: photo("home.gallery.2").alt,
    kicker: copyText("home.gallery.2.kicker"),
    title: copyText("home.gallery.2.title"),
    href: "/story",
  },

  // Row 2: 5 | 7
  {
    variant: "b",
    src: photo("home.gallery.3").src,
    alt: photo("home.gallery.3").alt,
    kicker: copyText("home.gallery.3.kicker"),
    title: copyText("home.gallery.3.title"),
    href: "/story",
  },
  {
    variant: "c",
    src: photo("home.gallery.4").src,
    alt: photo("home.gallery.4").alt,
    kicker: copyText("home.gallery.4.kicker"),
    title: copyText("home.gallery.4.title"),
    href: "/services",
  },

  // Row 3: 6 | 6  (close story, then close action)
  {
    variant: "e",
    src: photo("home.gallery.5").src,
    alt: photo("home.gallery.5").alt,
    kicker: copyText("home.gallery.5.kicker"),
    title: copyText("home.gallery.5.title"),
    href: "/story",
  },
  {
    variant: "d",
    src: photo("home.gallery.6").src,
    alt: photo("home.gallery.6").alt,
    kicker: copyText("home.gallery.6.kicker"),
    title: copyText("home.gallery.6.title"),
    href: buildWhatsAppLink(SITE.whatsappTemplates.giftCard, SOURCE_GIFT),
    external: true,
  },
];

function TileLink({
  href,
  external,
  children,
}: {
  href: string;
  external?: boolean;
  children: React.ReactNode;
}) {
  const cls =
    "block h-full rounded-[22px] focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/40 focus-visible:ring-offset-2 focus-visible:ring-offset-bg0";
  return external ? (
    <a href={href} target="_blank" rel="noreferrer" className={cls}>
      {children}
    </a>
  ) : (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}

function tileClass(v: Tile["variant"]) {
  // Balanced editorial rhythm, NO row-span (no gaps)
  switch (v) {
    case "hero":
      return "md:col-span-7 h-[320px] md:h-[380px]";
    case "a":
      return "md:col-span-5 h-[260px] md:h-[380px]";

    case "b":
      return "md:col-span-5 h-[240px] md:h-[360px]";
    case "c":
      return "md:col-span-7 h-[240px] md:h-[360px]";

    case "e":
      // Our Story (left of last row)
      return "md:col-span-6 h-[240px] md:h-[360px]";
    case "d":
      // Gift Card (right of last row) — CTA close
      return "md:col-span-6 h-[240px] md:h-[360px]";

    default:
      return "md:col-span-6 h-[240px] md:h-[360px]";
  }
}

export default function Gallery() {
  return (
    <section className="ui-section scroll-mt-nav">
      <Reveal>
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="text-xs tracking-[0.28em] uppercase text-ink">{copyText("home.gallery.eyebrow")}</p>
            <h2 className="mt-3 text-3xl md:text-5xl font-bold tracking-[-0.01em] text-ink leading-tight">
              {`${copyText("home.gallery.h2")} `}<span className="text-gold">{copyText("home.gallery.h2_accent")}</span>
            </h2>
            <p className="mt-4 text-sm md:text-base text-mist max-w-2xl">
              {copyText("home.gallery.lead")}
            </p>
          </div>
        </div>

        <div className="mt-10 md:mt-12 grid md:grid-cols-12 gap-3">
          {TILES.map((t, i) => (
            <motion.div
              data-reveal=""
              key={t.variant}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.55, delay: i * 0.06 }}
              className={[
                "relative overflow-hidden rounded-[22px] border border-ink/10 bg-ink/5 group",
                tileClass(t.variant),
              ].join(" ")}
            >
              <TileLink href={t.href} external={t.external}>
                <Image
                  src={t.src}
                  alt={t.alt}
                  fill
                  className={[
                    "object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]",
                    // Give Gift Card slightly more presence (CTA close)
                    t.variant === "d" ? "opacity-[0.96]" : "opacity-[0.94]",
                  ].join(" ")}
                  sizes="(max-width: 768px) 100vw, 50vw"
                  priority={t.variant === "hero"}
                />

                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(15,22,16,0.00),rgba(15,22,16,0.18)_45%,rgba(15,22,16,0.72))]" />

                <div className="absolute left-4 bottom-4 right-4">
                  <div className="flex items-end justify-between gap-3">
                    <div className="drop-shadow-[0_8px_22px_rgba(0,0,0,0.35)]">
                      {/* Full white, not 75%. This caption sits on a photograph, so its contrast
                          is whatever the picture is that day — 3.62 measured on a phone. The
                          transparency was the part we control, and dropping it is the fix that
                          touches no colour value (Q-SHOP-033, WS item 2). */}
                      <div className="text-[11px] tracking-[0.26em] uppercase text-white">
                        {t.kicker}
                      </div>
                      <div className="mt-1 text-sm md:text-base font-semibold leading-snug text-white/90">
                        {t.title}
                      </div>
                    </div>

                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-gold/30 bg-black/[0.18] backdrop-blur-sm group-hover:bg-black/[0.28] transition">
                      <ArrowUpRight className="h-5 w-5 text-gold" />
                    </span>
                  </div>
                </div>
              </TileLink>
            </motion.div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
