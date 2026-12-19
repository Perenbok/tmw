"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { submitLead } from "@/lib/submitLead";
import { WORK_CATEGORIES, WorkPhoto } from "@/data/workCategories";
import WorkCategoryBuilderItems from "@/components/WorkCategoryBuilderItems";

interface WorkCategoryGalleryProps {
  slug?: string;
}

export default function WorkCategoryGallery({ slug }: WorkCategoryGalleryProps) {
  const pathname = usePathname();
  const category =
    WORK_CATEGORIES.find((c) => c.slug === slug) ||
    WORK_CATEGORIES.find((c) => pathname.includes(c.slug)) ||
    WORK_CATEGORIES[0];

  const [activePhoto, setActivePhoto] = useState<WorkPhoto | null>(null);
  const [quoteOpen, setQuoteOpen] = useState(false);

  return (
    <div className="min-h-screen bg-concrete text-carbon selection:bg-acid selection:text-carbon flex flex-col">
      <Header onOpenQuote={() => setQuoteOpen(true)} />

      <main className="flex-1 bg-carbon text-white">
        <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-14 sm:py-20">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/20 pb-8 mb-10">
            <div>
              <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase mb-4">
                <Link
                  href="/our-work"
                  className="border border-white/30 px-3 py-1.5 text-white hover:border-acid hover:text-acid transition-colors"
                >
                  ← ALL WORK CATEGORIES
                </Link>
                <span className="bg-acid text-carbon px-2.5 py-1.5 font-bold">
                  {category.code} / GALLERY
                </span>
              </div>

              <h1 className="font-display text-5xl sm:text-8xl uppercase tracking-tight leading-[0.9] text-white">
                {category.title}
              </h1>
              <p className="font-mono text-xs sm:text-sm text-white/70 uppercase mt-4">
                {category.subtitle}
              </p>
            </div>

            <button
              onClick={() => setQuoteOpen(true)}
              className="bg-acid hover:bg-white text-carbon font-mono text-xs font-bold uppercase tracking-wider px-6 py-4 transition-colors cursor-pointer"
            >
              REQUEST SIMILAR PROJECT QUOTE →
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {category.photos.map((photo, idx) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => setActivePhoto(photo)}
                className="text-left border border-white/20 bg-white/5 hover:border-acid transition-colors flex flex-col justify-between group cursor-pointer"
              >
                <div className="relative h-72 w-full overflow-hidden border-b border-white/20">
                  <img
                    src={photo.src}
                    alt={photo.title}
                    className="w-full h-full object-cover grayscale contrast-125 group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500"
                  />
                  <div className="absolute top-3 left-3 bg-carbon/90 border border-white/20 px-2.5 py-1 font-mono text-[11px] text-acid">
                    0{idx + 1} • {photo.id}
                  </div>
                  <div className="absolute bottom-3 right-3 bg-acid text-carbon px-2.5 py-1 font-mono text-[10px] font-bold uppercase opacity-0 group-hover:opacity-100 transition-opacity">
                    EXPAND PHOTO ↗
                  </div>
                </div>

                <div className="p-5">
                  <div className="font-mono text-[11px] text-white/60 uppercase mb-1.5">
                    {photo.location}
                  </div>
                  <h2 className="font-display text-2xl uppercase tracking-wide text-white mb-3">
                    {photo.title}
                  </h2>
                  <div className="font-mono text-xs text-acid border-t border-white/15 pt-3">
                    {photo.spec}
                  </div>
                </div>
              </button>
            ))}
          </div>
        
          <WorkCategoryBuilderItems />
        </section>
      </main>

      <Footer onOpenQuote={() => setQuoteOpen(true)} />

      {activePhoto && (
        <div
          onClick={() => setActivePhoto(null)}
          className="fixed inset-0 z-50 bg-carbon/95 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl w-full border-2 border-acid bg-carbon text-white"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/20 font-mono text-xs">
              <span className="text-acid font-bold">
                {activePhoto.id} • {activePhoto.location}
              </span>
              <button
                onClick={() => setActivePhoto(null)}
                className="border border-white/30 px-3 py-1 hover:bg-acid hover:text-carbon cursor-pointer"
              >
                CLOSE ✕
              </button>
            </div>
            <img
              src={activePhoto.src}
              alt={activePhoto.title}
              className="w-full max-h-[75vh] object-contain bg-black"
            />
            <div className="p-4 font-mono text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="font-bold uppercase">{activePhoto.title}</span>
              <span className="text-acid">{activePhoto.spec}</span>
            </div>
          </div>
        </div>
      )}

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
              CATEGORY: <span className="font-bold">{category.title}</span> • CALL{" "}
              <a href="tel:+18137557411" className="font-bold underline">
                (813) 755-7411
              </a>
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
                  source: "src/components/WorkCategoryGallery.tsx",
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
