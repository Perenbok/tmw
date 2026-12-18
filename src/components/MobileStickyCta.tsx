"use client";

interface MobileStickyCtaProps {
  onOpenQuote?: (service?: string) => void;
}

export default function MobileStickyCta({ onOpenQuote }: MobileStickyCtaProps) {
  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t-2 border-carbon bg-concrete shadow-[0_-4px_12px_rgba(0,0,0,0.18)] grid grid-cols-2">
      <a
        href="tel:+18137557411"
        className="flex items-center justify-center gap-2 py-3.5 px-3 font-mono text-xs font-bold uppercase tracking-wider text-carbon bg-white hover:bg-carbon hover:text-acid border-r border-carbon transition-colors"
      >
        <span>☎</span>
        <span>CALL NOW</span>
      </a>
      <button
        type="button"
        onClick={() => {
          if (onOpenQuote) {
            onOpenQuote();
          } else {
            window.location.href = "/tmw/contact";
          }
        }}
        className="flex items-center justify-center gap-2 py-3.5 px-3 font-mono text-xs font-bold uppercase tracking-wider text-carbon bg-acid hover:bg-carbon hover:text-acid transition-colors cursor-pointer"
      >
        <span>GET A QUOTE</span>
        <span>→</span>
      </button>
    </div>
  );
}
