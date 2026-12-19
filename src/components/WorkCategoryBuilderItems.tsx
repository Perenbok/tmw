"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { useSiteBuilder } from "@/components/SiteBuilderBlocks";
import { DEFAULT_SITE_BUILDER, getVisibleBlocks } from "@/lib/siteBuilder";

interface ExtraGalleryItem {
  id: string;
  src: string;
  title: string;
  location: string;
  spec: string;
}

function cleanPath(url?: string): string {
  if (!url) return "";
  return url
    .trim()
    .replace(/[?#].*$/, "")
    .replace(/^https?:\/\/[^/]+/i, "")
    .replace(/^\/tmw(?=\/|$)/i, "")
    .replace(/\/+$/, "")
    .toLowerCase();
}

function isVideoUrl(url?: string): boolean {
  if (!url) return false;
  return (
    url.startsWith("data:video/") ||
    /\.(mp4|webm|mov|ogg)(\?.*)?$/i.test(url)
  );
}

export default function WorkCategoryBuilderItems({ slug }: { slug?: string }) {
  const pathname = usePathname() || "";
  const { data } = useSiteBuilder();
  const [activeItem, setActiveItem] = useState<ExtraGalleryItem | null>(null);

  const normalizedPath = cleanPath(pathname);
  const currentSlug = (
    slug ||
    normalizedPath.split("/").filter(Boolean).pop() ||
    ""
  ).toLowerCase();
  if (!currentSlug) return null;

  const targetHref = "/our-work/" + currentSlug;
  const defaultBlocks = DEFAULT_SITE_BUILDER["our-work"].blocks;
  const defaultBlockMap = new Map(defaultBlocks.map((b) => [b.id, b]));
  const visibleBlocks = getVisibleBlocks(data, "our-work");

  const extraItems: ExtraGalleryItem[] = [];
  const seenIds = new Set<string>();

  for (const block of visibleBlocks) {
    const blockMatches = cleanPath(block.buttonLink) === targetHref;
    const defBlock = defaultBlockMap.get(block.id);
    const defItemMap = new Map(
      (defBlock?.items || []).map((it) => [it.id, it])
    );

    for (const it of block.items || []) {
      const itemMatches = blockMatches || cleanPath(it.href) === targetHref;
      if (!itemMatches) continue;

      const defItem = defItemMap.get(it.id);
      const isChanged =
        !defItem ||
        (it.label || "") !== (defItem.label || "") ||
        (it.subtitle || "") !== (defItem.subtitle || "") ||
        (it.content || "") !== (defItem.content || "") ||
        (it.href || "") !== (defItem.href || "") ||
        (it.mediaUrl || "") !== (defItem.mediaUrl || "");

      if (!isChanged || seenIds.has(it.id)) continue;
      seenIds.add(it.id);

      extraItems.push({
        id: it.id,
        src: it.mediaUrl || "",
        title: it.label || "PROJECT ITEM",
        location: it.subtitle || "TAMPA BAY, FL",
        spec: it.content || "",
      });
    }
  }

  if (extraItems.length === 0) return null;

  return (
    <>
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {extraItems.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveItem(item)}
            className="text-left border border-white/20 bg-white/5 hover:border-acid transition-colors flex flex-col justify-between group cursor-pointer"
          >
            <div className="relative h-72 w-full overflow-hidden border-b border-white/20 bg-black/40">
              {item.src ? (
                isVideoUrl(item.src) ? (
                  <video
                    src={item.src}
                    muted
                    loop
                    playsInline
                    autoPlay
                    className="w-full h-full object-cover grayscale contrast-125 group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500"
                  />
                ) : (
                  <img
                    src={item.src}
                    alt={item.title}
                    className="w-full h-full object-cover grayscale contrast-125 group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500"
                  />
                )
              ) : (
                <div className="w-full h-full flex items-center justify-center font-mono text-xs text-white/40 uppercase">
                  NO MEDIA
                </div>
              )}
              <div className="absolute top-3 left-3 bg-carbon/90 border border-white/20 px-2.5 py-1 font-mono text-[11px] text-acid">
                NEW {String(idx + 1).padStart(2, "0")}
              </div>
              <div className="absolute bottom-3 right-3 bg-acid text-carbon px-2.5 py-1 font-mono text-[10px] font-bold uppercase opacity-0 group-hover:opacity-100 transition-opacity">
                EXPAND ↗
              </div>
            </div>

            <div className="p-5">
              <div className="font-mono text-[11px] text-white/60 uppercase mb-1.5">
                {item.location}
              </div>
              <h2 className="font-display text-2xl uppercase tracking-wide text-white mb-3">
                {item.title}
              </h2>
              {item.spec && (
                <div className="font-mono text-xs text-acid border-t border-white/15 pt-3">
                  {item.spec}
                </div>
              )}
            </div>
          </button>
        ))}
      </div>

      {activeItem && (
        <div
          onClick={() => setActiveItem(null)}
          className="fixed inset-0 z-50 bg-carbon/95 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl w-full border-2 border-acid bg-carbon text-white"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/20 font-mono text-xs">
              <span className="text-acid font-bold uppercase">
                {activeItem.title} • {activeItem.location}
              </span>
              <button
                type="button"
                onClick={() => setActiveItem(null)}
                className="border border-white/30 px-3 py-1 hover:bg-acid hover:text-carbon cursor-pointer"
              >
                CLOSE ✕
              </button>
            </div>
            {activeItem.src &&
              (isVideoUrl(activeItem.src) ? (
                <video
                  src={activeItem.src}
                  controls
                  autoPlay
                  className="w-full max-h-[75vh] object-contain bg-black"
                />
              ) : (
                <img
                  src={activeItem.src}
                  alt={activeItem.title}
                  className="w-full max-h-[75vh] object-contain bg-black"
                />
              ))}
            <div className="p-4 font-mono text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="font-bold uppercase">{activeItem.title}</span>
              <span className="text-acid">{activeItem.spec}</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
