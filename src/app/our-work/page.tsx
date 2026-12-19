"use client";

import { useState } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SiteBuilderBlocks from "@/components/SiteBuilderBlocks";
import { submitLead } from "@/lib/submitLead";
import { WORK_CATEGORIES } from "@/data/workCategories";

export default function OurWorkPage() {
  const [quoteOpen, setQuoteOpen] = useState(false);

  return (
    <div className="min-h-screen bg-concrete text-carbon selection:bg-acid selection:text-carbon flex flex-col">
      <Header onOpenQuote={() => setQuoteOpen(true)} />

      <main className="flex-1 bg-carbon text-white">
        <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-16 sm:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/20 pb-8 mb-12">
            <div>
              <div className="font-mono text-xs uppercase bg-acid text-carbon inline-block px-2 py-0.5 font-bold mb-3">
                PROJECT GALLERIES BY SERVICE • TAMPA BAY, FL
              </div>
              <h1 className="font-display text-6xl sm:text-8xl uppercase tracking-tight leading-none text-white">
                OUR WORK
              </h1>
            </div>
            <div className="font-mono text-xs uppercase text-white/75">
              SELECT A SERVICE CARD TO OPEN PHOTO GALLERY
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {WORK_CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                href={cat.href}
                className="group border border-white/25 bg-white/5 hover:border-acid flex flex-col justify-between transition-all duration-300"
              >
                <div className="relative h-72 overflow-hidden border-b border-white/20">
                  <img
                    src={cat.coverImage}
                    alt={cat.title}
                    className="w-full h-full object-cover grayscale contrast-125 group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500"
                  />
                  <div className="absolute top-3 left-3 bg-carbon/90 border border-white/25 px-2.5 py-1 font-mono text-xs text-acid font-bold">
                    {cat.code} / SERVICE GALLERY
                  </div>
                  <div className="absolute bottom-3 right-3 bg-acid text-carbon px-2.5 py-1 font-mono text-[11px] font-bold uppercase">
                    {cat.photos.length} PHOTOS →
                  </div>
                </div>

                <div className="p-6 flex items-end justify-between gap-4 bg-carbon group-hover:bg-acid group-hover:text-carbon transition-colors duration-200">
                  <div>
                    <div className="font-mono text-[11px] opacity-75 uppercase mb-1">
                      {cat.subtitle}
                    </div>
                    <h2 className="font-display text-3xl uppercase tracking-wide leading-none">
                      {cat.title}
                    </h2>
                  </div>
                  <span className="font-mono text-2xl font-bold transition-transform duration-200 group-hover:translate-x-1.5">
                    →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <SiteBuilderBlocks page="our-work" mode="changed" />
      <Footer onOpenQuote={() => setQuoteOpen(true)} />

      {quoteOpen && (
        <div className="fixed inset-0 z-50 bg-carbon/80 backdrop-blur-xs flex items-center justify-center p-4 text-carbon">
          <div className="bg-concrete border-2 border-carbon max-w-lg w-full p-6 sm:p-8 shadow-[8px_8px_0px_#C4F000]">
            <div className="flex items-center justify-between border-b border-carbon pb-4 mb-4">
              <h3 className="font-display text-3xl uppercase">REQUEST ON-SITE QUOTE</h3>
              <button
                onClick={() => setQuoteOpen(false)}
                className="font-mono text-sm font-bold border border-carbon px-3 py-1 hover:bg-carbon hover:text-acid cursor-pointer"
              >
                ESC ✕
              </button>
            </div>
            <p className="font-mono text-xs text-carbon/80 mb-6">
              CALL{" "}
              <a href="tel:+18137557411" className="font-bold underline">
                (813) 755-7411
              </a>{" "}
              OR LEAVE YOUR DETAILS BELOW.
            </p>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                await submitLead({
                  service: "QUOTE REQUEST",
                  name: String(fd.get("name") || ""),
                  phone: String(fd.get("phone") || ""),
                  details: String(fd.get("details") || ""),
                  source: "src/app/our-work/page.tsx",
                });
                setQuoteOpen(false);
              }}
              className="space-y-4 font-mono text-xs"
            >
              <input
                required
                type="text"
                name="name" placeholder="YOUR NAME / COMPANY"
                className="w-full border border-carbon bg-white p-3"
              />
              <input
                required
                type="tel"
                name="phone" placeholder="(813) 000-0000"
                className="w-full border border-carbon bg-white p-3"
              />
              <textarea
                required
                rows={3}
                name="details" placeholder="PROJECT DETAILS & ZIP CODE..."
                className="w-full border border-carbon bg-white p-3"
              />
              <button
                type="submit"
                className="w-full bg-acid hover:bg-carbon hover:text-acid text-carbon border border-carbon font-bold uppercase py-4 cursor-pointer"
              >
                SEND ESTIMATE REQUEST →
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
