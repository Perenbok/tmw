"use client";

import { type ReactNode, useEffect, useState } from "react";
import Link from "next/link";
import {
  DEFAULT_BLOCK_IDS,
  DEFAULT_SITE_BUILDER,
  STORAGE_KEY,
  type BlockType,
  type BuilderBlock,
  type PageKey,
  type SiteBuilderData,
  getVisibleBlocks,
  isExternalHref,
  isVideoUrl,
} from "@/lib/siteBuilder";

export function useSiteBuilder(): {
  data: SiteBuilderData;
  isLocalPreview: boolean;
} {
  const [data, setData] = useState<SiteBuilderData>(DEFAULT_SITE_BUILDER);
  const [isLocalPreview, setIsLocalPreview] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<SiteBuilderData>;
        setData({
          home: parsed.home || DEFAULT_SITE_BUILDER.home,
          services: parsed.services || DEFAULT_SITE_BUILDER.services,
          "our-work": parsed["our-work"] || DEFAULT_SITE_BUILDER["our-work"],
          reviews: parsed.reviews || DEFAULT_SITE_BUILDER.reviews,
          contact: parsed.contact || DEFAULT_SITE_BUILDER.contact,
          global: parsed.global || DEFAULT_SITE_BUILDER.global,
        });
        setIsLocalPreview(true);
      }
    } catch {}
  }, []);

  return { data, isLocalPreview };
}

function ActionLink({
  href,
  className,
  children,
}: {
  href: string;
  className: string;
  children: ReactNode;
}) {
  if (isExternalHref(href)) {
    const isHttp = /^https?:/i.test(href);
    return (
      <a
        href={href}
        className={className}
        target={isHttp ? "_blank" : undefined}
        rel={isHttp ? "noopener noreferrer" : undefined}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href || "/"} className={className}>
      {children}
    </Link>
  );
}

function MediaBox({
  url,
  alt,
  className,
}: {
  url: string;
  alt: string;
  className: string;
}) {
  if (isVideoUrl(url)) {
    return (
      <video
        src={url}
        autoPlay
        loop
        muted
        playsInline
        className={className}
      />
    );
  }
  return <img src={url} alt={alt} className={className} />;
}

function HeroBlockView({ block }: { block: BuilderBlock }) {
  const slides = block.items || [];
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const t = setInterval(() => {
      setIdx((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(t);
  }, [paused, slides.length]);

  const safeIdx = slides.length > 0 ? idx % slides.length : 0;
  const activeSlide = slides.length > 0 ? slides[safeIdx] : null;
  const mediaUrl = activeSlide?.mediaUrl || block.imageUrl;
  const title = activeSlide?.label || block.title;
  const badge = activeSlide?.subtitle || block.badge;
  const link = activeSlide?.href || block.buttonLink || "/contact";

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 border-b-2 border-carbon bg-white">
      <div className="lg:col-span-6 p-8 md:p-12 flex flex-col justify-between gap-6 border-b-2 lg:border-b-0 lg:border-r-2 border-carbon">
        <div className="space-y-5">
          {badge && (
            <div className="inline-block border border-carbon px-3 py-1 font-mono text-[11px] uppercase tracking-wider">
              {badge}
            </div>
          )}
          <h2 className="font-display text-4xl sm:text-6xl uppercase leading-[0.95] text-carbon">
            {title}
          </h2>
          {activeSlide?.content ? (
            <p className="font-mono text-xs sm:text-sm uppercase leading-relaxed text-carbon/80 max-w-xl">
              {activeSlide.content}
            </p>
          ) : (
            <div
              className="font-mono text-xs sm:text-sm uppercase leading-relaxed text-carbon/80 max-w-xl [&_ul]:list-disc [&_ul]:pl-5"
              dangerouslySetInnerHTML={{ __html: block.content }}
            />
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-carbon/20">
          {block.buttonText && (
            <ActionLink
              href={link}
              className="inline-block bg-acid border border-carbon px-6 py-3 font-mono text-xs font-bold uppercase shadow-[3px_3px_0px_#141414] hover:bg-carbon hover:text-acid transition-colors"
            >
              {block.buttonText}
            </ActionLink>
          )}
          {slides.length > 1 && (
            <div className="flex items-center gap-1.5 font-mono text-xs">
              {slides.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setIdx(i)}
                  className={`px-3 py-2 border border-carbon cursor-pointer transition-colors ${
                    safeIdx === i
                      ? "bg-carbon text-acid font-bold"
                      : "bg-white hover:bg-acid"
                  }`}
                >
                  0{i + 1}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPaused((v) => !v)}
                className="px-3 py-2 border border-carbon bg-white hover:bg-acid cursor-pointer"
                title={paused ? "Продолжить" : "Пауза"}
              >
                {paused ? "▶" : "❚❚"}
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="lg:col-span-6 relative min-h-[300px] sm:min-h-[420px] bg-carbon overflow-hidden">
        {mediaUrl ? (
          <MediaBox
            url={mediaUrl}
            alt={title}
            className="w-full h-full object-cover grayscale contrast-125"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center font-mono text-xs text-white/60 uppercase p-6">
            Медиа не задано
          </div>
        )}
      </div>
    </section>
  );
}

function FaqBlockView({ block }: { block: BuilderBlock }) {
  const items = block.items || [];
  const [openId, setOpenId] = useState<string | null>(items[0]?.id || null);

  return (
    <section
      id="faq"
      className="border-b-2 border-carbon bg-white px-6 py-12 md:px-12"
    >
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-carbon pb-4">
          <div className="space-y-2">
            {block.badge && (
              <div className="inline-block border border-carbon bg-acid px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase">
                {block.badge}
              </div>
            )}
            <h2 className="font-display text-3xl sm:text-5xl uppercase leading-none text-carbon">
              {block.title}
            </h2>
            {block.content && (
              <div
                className="font-sans text-sm text-carbon/80 max-w-2xl"
                dangerouslySetInnerHTML={{ __html: block.content }}
              />
            )}
          </div>
          {block.buttonText && (
            <ActionLink
              href={block.buttonLink || "/contact"}
              className="inline-block bg-carbon text-acid border border-carbon px-5 py-2.5 font-mono text-xs font-bold uppercase hover:bg-acid hover:text-carbon transition-colors"
            >
              {block.buttonText}
            </ActionLink>
          )}
        </div>

        <div className="space-y-3">
          {items.map((it) => {
            const isOpen = openId === it.id;
            return (
              <div
                key={it.id}
                className="border-2 border-carbon bg-white shadow-[3px_3px_0px_#141414]"
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : it.id)}
                  className="w-full flex items-center justify-between gap-4 p-4 text-left cursor-pointer hover:bg-concrete/30 transition-colors"
                >
                  <div className="space-y-1">
                    {it.subtitle && (
                      <div className="font-mono text-[10px] uppercase text-carbon/60">
                        {it.subtitle}
                      </div>
                    )}
                    <div className="font-mono text-xs sm:text-sm font-bold uppercase text-carbon">
                      {it.label}
                    </div>
                  </div>
                  <span className="shrink-0 w-7 h-7 border border-carbon bg-acid flex items-center justify-center font-mono text-sm font-bold">
                    {isOpen ? "−" : "+"}
                  </span>
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 pt-2 border-t border-carbon/20 font-sans text-sm text-carbon/85 leading-relaxed space-y-2">
                    <p>{it.content}</p>
                    {it.href && (
                      <ActionLink
                        href={it.href}
                        className="inline-block font-mono text-[11px] font-bold uppercase underline hover:text-black"
                      >
                        Подробнее →
                      </ActionLink>
                    )}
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

function GenericBlockView({ block }: { block: BuilderBlock }) {
  const items = block.items || [];

  return (
    <section className="border-b-2 border-carbon bg-white px-6 py-12 md:px-12">
      <div className="max-w-6xl mx-auto space-y-6">
        <div
          className={
            block.imageUrl
              ? "grid grid-cols-1 md:grid-cols-2 gap-6 items-center"
              : "flex flex-wrap items-end justify-between gap-4"
          }
        >
          <div className="space-y-3">
            {block.badge && (
              <div className="inline-block border border-carbon bg-acid px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase">
                {block.badge}
              </div>
            )}
            <h2 className="font-display text-3xl sm:text-5xl uppercase leading-none text-carbon">
              {block.title}
            </h2>
            {block.content && (
              <div
                className="font-sans text-sm text-carbon/85 leading-relaxed [&_ul]:list-disc [&_ul]:pl-5 [&_a]:underline"
                dangerouslySetInnerHTML={{ __html: block.content }}
              />
            )}
            {block.buttonText && (
              <div className="pt-1">
                <ActionLink
                  href={block.buttonLink || "/contact"}
                  className="inline-block bg-acid border border-carbon px-5 py-2.5 font-mono text-xs font-bold uppercase shadow-[3px_3px_0px_#141414] hover:bg-carbon hover:text-acid transition-colors"
                >
                  {block.buttonText}
                </ActionLink>
              </div>
            )}
          </div>
          {block.imageUrl && (
            <div className="h-64 md:h-80 border-2 border-carbon bg-carbon overflow-hidden shadow-[4px_4px_0px_#141414]">
              <MediaBox
                url={block.imageUrl}
                alt={block.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}
        </div>

        {items.length > 0 && block.type === "menu" && (
          <div className="flex flex-wrap gap-2 pt-2 border-t border-carbon/20">
            {items.map((it) => (
              <ActionLink
                key={it.id}
                href={it.href || "/"}
                className="px-3.5 py-2 border border-carbon bg-concrete/20 font-mono text-xs font-bold uppercase hover:bg-acid transition-colors"
              >
                {it.label}
              </ActionLink>
            ))}
          </div>
        )}

        {items.length > 0 && block.type !== "menu" && (
          <div
            className={`grid grid-cols-1 gap-4 ${
              block.type === "reviews"
                ? "md:grid-cols-2"
                : "sm:grid-cols-2 lg:grid-cols-3"
            }`}
          >
            {items.map((it) => {
              const cardContent = (
                <div className="h-full border-2 border-carbon bg-white flex flex-col justify-between shadow-[3px_3px_0px_#141414] hover:shadow-[5px_5px_0px_#FF6A00] transition-shadow">
                  <div>
                    {it.mediaUrl && (
                      <div className="h-44 border-b-2 border-carbon bg-carbon overflow-hidden">
                        <MediaBox
                          url={it.mediaUrl}
                          alt={it.label}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="p-4 space-y-2">
                      {it.subtitle && (
                        <div className="font-mono text-[10px] font-bold uppercase text-carbon/60">
                          {it.subtitle}
                        </div>
                      )}
                      <h3 className="font-display text-xl uppercase leading-tight text-carbon">
                        {it.label}
                      </h3>
                      {it.content && (
                        <p className="font-sans text-xs sm:text-sm text-carbon/80 leading-relaxed">
                          {it.content}
                        </p>
                      )}
                    </div>
                  </div>
                  {it.href && (
                    <div className="px-4 py-2.5 border-t border-carbon/20 font-mono text-[10px] font-bold uppercase text-carbon">
                      Открыть →
                    </div>
                  )}
                </div>
              );

              if (it.href) {
                return (
                  <ActionLink
                    key={it.id}
                    href={it.href}
                    className="block h-full"
                  >
                    {cardContent}
                  </ActionLink>
                );
              }
              return <div key={it.id}>{cardContent}</div>;
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export function renderBuilderBlock(block: BuilderBlock) {
  if (block.type === "hero") {
    return <HeroBlockView key={block.id} block={block} />;
  }
  if (block.type === "faq") {
    return <FaqBlockView key={block.id} block={block} />;
  }
  return <GenericBlockView key={block.id} block={block} />;
}

export default function SiteBuilderBlocks({
  page,
  mode = "custom",
  onlyTypes,
  excludeTypes,
}: {
  page: PageKey;
  mode?: "all" | "custom" | "changed";
  onlyTypes?: BlockType[];
  excludeTypes?: BlockType[];
}) {
  const { data } = useSiteBuilder();
  const defaultBlockMap = new Map<string, BuilderBlock>(
    DEFAULT_SITE_BUILDER[page].blocks.map((b) => [b.id, b])
  );

  const visible = getVisibleBlocks(data, page)
    .filter((b) => {
      if (onlyTypes && !onlyTypes.includes(b.type)) return false;
      if (excludeTypes && excludeTypes.includes(b.type)) return false;
      if (mode === "custom" && DEFAULT_BLOCK_IDS[page].includes(b.id)) {
        return false;
      }
      return true;
    })
    .map((b): BuilderBlock | null => {
      if (mode !== "changed") return b;
      const def = defaultBlockMap.get(b.id);
      if (!def) return b;
      const defItemMap = new Map((def.items || []).map((it) => [it.id, it]));
      const changedItems = (b.items || []).filter((it) => {
        const di = defItemMap.get(it.id);
        if (!di) return true;
        return (
          it.label !== di.label ||
          (it.subtitle || "") !== (di.subtitle || "") ||
          it.content !== di.content ||
          (it.href || "") !== (di.href || "") ||
          (it.mediaUrl || "") !== (di.mediaUrl || "")
        );
      });
      const headerChanged =
        b.title !== def.title ||
        b.content !== def.content ||
        (b.badge || "") !== (def.badge || "") ||
        b.imageUrl !== def.imageUrl ||
        b.buttonText !== def.buttonText ||
        b.buttonLink !== def.buttonLink;
      if (!headerChanged && changedItems.length === 0) return null;
      if (!headerChanged && changedItems.length > 0) {
        return { ...b, items: changedItems };
      }
      return b;
    })
    .filter((b): b is BuilderBlock => b !== null);

  if (visible.length === 0) return null;

  return <div data-builder-page={page}>{visible.map(renderBuilderBlock)}</div>;
}
