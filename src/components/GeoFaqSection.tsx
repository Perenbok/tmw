"use client";

import { useState } from "react";

const FAQ_ITEMS = [
  {
    q: "Do you offer same-day emergency mobile welding in Tampa Bay?",
    a: "Yes. Tampa Mobile Welding LLC operates a fully self-powered mobile welding rig for same-day emergency dispatch across Tampa, Brandon, Clearwater, St. Petersburg, Wesley Chapel, and Riverview. Call (813) 755-7411 for immediate response.",
  },
  {
    q: "Do you need access to electricity on my job site?",
    a: "No. Our mobile unit is 100% self-contained with its own industrial generator, plasma cutter, and welding gear. We can weld structural steel, gates, trailers, and heavy equipment anywhere on-site.",
  },
  {
    q: "What welding processes and metals do you handle?",
    a: "We handle MIG, TIG, Stick, and Flux-Core welding for structural steel, mild steel, stainless steel, and aluminum. We also provide on-site plasma cutting up to 1 inch thickness.",
  },
  {
    q: "How do I get an upfront estimate?",
    a: "Request a quote directly on our website or call (813) 755-7411. We provide clear, upfront pricing with zero hidden fees for commercial contractors and property owners.",
  },
  {
    q: "What are your operating hours and dispatch address?",
    a: "We operate Monday through Saturday from 7:00 AM to 7:00 PM (Sunday closed) out of 9430 Lazy Lane, Tampa, FL 33614.",
  },
];

export default function GeoFaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <section id="faq" className="border-b border-carbon bg-concrete">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-16 sm:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-carbon pb-8 mb-10">
          <div>
            <div className="font-mono text-xs uppercase bg-acid inline-block px-2 py-0.5 font-bold mb-3 border border-carbon">
              DIRECT ANSWERS • TAMPA BAY, FL
            </div>
            <h2 className="font-display text-5xl sm:text-7xl uppercase tracking-tight leading-none">
              FAQ
            </h2>
          </div>
          <p className="font-mono text-xs uppercase text-carbon/80 max-w-md leading-relaxed">
            KEY DETAILS ABOUT OUR SELF-POWERED MOBILE RIG, DISPATCH AREAS, WELDING PROCESSES, AND UPFRONT PRICING.
          </p>
        </div>

        <div className="border-t border-l border-r border-carbon bg-white">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.q} className="border-b border-carbon">
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left hover:bg-acid/30 transition-colors cursor-pointer"
                >
                  <span className="font-mono text-xs sm:text-sm font-bold uppercase">
                    0{idx + 1} / {item.q}
                  </span>
                  <span className="font-mono text-lg font-bold shrink-0">
                    {isOpen ? "−" : "+"}
                  </span>
                </button>
                {isOpen && (
                  <div className="px-6 pb-6 pt-1 font-mono text-xs sm:text-sm text-carbon/85 leading-relaxed border-t border-carbon/15 bg-concrete/20">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
