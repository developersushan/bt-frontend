"use client";

import React from "react";
import { Sparkles, ArrowUpRight } from "lucide-react";

interface PromotionItem {
  id: string;
  tag: string;
  title: string;
  image: string;
  alt: string;
  href?: string;
}

const PROMOTIONS: PromotionItem[] = [
  {
    id: "gb444-first-deposit",
    tag: "Welcome Offer",
    title: "GB444 First Deposit Bonus | Up to 100% & 3-Stage Rewards",
    image: "/images/promotions/gb444-bonus.jpg",
    alt: "GB444 First Deposit Bonus",
    href: "#gb444-bonus",
  },
  {
    id: "christmas-championship",
    tag: "Limited Event",
    title: "Christmas Championship",
    image: "/images/promotions/christmas-showdown.jpg",
    alt: "Christmas Champions Showdown",
    href: "#christmas-championship",
  },
];

export default function PromotionSectionTransparent() {
  return (
    <section className="w-full">
      <div className="container">
        <h1 className="mb-6 text-xl font-bold text-white">Promotion</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {PROMOTIONS.map((promo) => (
            <article
              key={promo.id}
              className="group relative rounded-2xl border border-white/10 bg-white/4 backdrop-blur-md overflow-hidden shadow-lg hover:border-white/25 hover:bg-white/[0.07] transition-all duration-300 flex flex-col"
            >
              {/* Banner Container */}
              <div className="relative w-full aspect-16/7 overflow-hidden bg-black/20">
                <img
                  src={promo.image}
                  alt={promo.alt}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                />

                {/* Light sweep on hover */}
                <div className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out bg-linear-to-r from-transparent via-white/15 to-transparent skew-x-[-20deg]" />

                {/* Floating Tag */}
                <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-black/60 backdrop-blur-md border border-amber-300/30 px-3 py-1 text-[11px] font-semibold tracking-wide text-amber-300">
                  <Sparkles className="w-3 h-3 text-amber-400" />
                  {promo.tag}
                </span>
              </div>

              {/* Glass Footer Bar */}
              <div className="px-4 py-3.5 flex items-center justify-between gap-4 border-t border-white/10">
                <h3 className="text-slate-100 group-hover:text-white text-sm sm:text-[15px] font-semibold truncate transition-colors">
                  {promo.title}
                </h3>

                <button
                  type="button"
                  onClick={() => console.log("Clicked:", promo.id)}
                  className="group/btn shrink-0 inline-flex items-center gap-1 px-4 py-1.5 rounded-lg text-xs sm:text-sm font-extrabold text-[#2e1800] bg-linear-to-b from-[#ffe866] via-[#ffc800] to-[#ea9200] hover:from-[#fff08a] hover:to-[#ffaa00] shadow-[inset_0_1px_1px_rgba(255,255,255,0.75),0_4px_12px_rgba(245,158,11,0.3)] active:scale-95 transition-all cursor-pointer"
                >
                  <span>More</span>
                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
