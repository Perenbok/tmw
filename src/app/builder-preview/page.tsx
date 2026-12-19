"use client";

import { useState } from "react";
import Link from "next/link";
import SiteBuilderBlocks, { useSiteBuilder } from "@/components/SiteBuilderBlocks";
import type { PageKey } from "@/lib/siteBuilder";

const TABS: { id: PageKey; label: string }[] = [
  { id: "home", label: "HOME" },
  { id: "services", label: "SERVICES" },
  { id: "our-work", label: "OUR WORK" },
  { id: "reviews", label: "REVIEWS" },
  { id: "contact", label: "CONTACT" },
  { id: "global", label: "MENU & FOOTER" },
];

export default function BuilderPreviewPage() {
  const [tab, setTab] = useState<PageKey>("home");
  const { isLocalPreview } = useSiteBuilder();

  return (
    <div className="min-h-screen bg-white text-carbon">
      <div className="sticky top-0 z-50 border-b-2 border-carbon bg-carbon text-white px-4 py-3 flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="bg-acid text-carbon font-bold px-2 py-1 uppercase">
            Live Builder Preview
          </span>
          <span className="px-2 py-1 border border-white/30 text-[10px] uppercase">
            {isLocalPreview
              ? "Источник: локальные правки (localStorage)"
              : "Источник: siteBuilder.json"}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 border font-bold uppercase cursor-pointer text-[11px] ${
                tab === t.id
                  ? "bg-acid text-carbon border-acid"
                  : "border-white/40 text-white hover:bg-white/10"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <Link
            href="/admin"
            className="px-3 py-1.5 border border-acid text-acid font-bold uppercase hover:bg-acid hover:text-carbon"
          >
            ← В админку
          </Link>
          <Link
            href="/"
            className="px-3 py-1.5 border border-white/40 text-white font-bold uppercase hover:bg-white hover:text-carbon"
          >
            На сайт
          </Link>
        </div>
      </div>

      <SiteBuilderBlocks page={tab} mode="all" />
    </div>
  );
}
