import initialData from "@/data/siteBuilder.json";

export type PageKey =
  | "home"
  | "services"
  | "our-work"
  | "reviews"
  | "contact"
  | "global";

export type BlockType =
  | "hero"
  | "features"
  | "categories"
  | "gallery"
  | "reviews"
  | "faq"
  | "cta"
  | "menu"
  | "contact"
  | "text";

export type BlockSubItem = {
  id: string;
  label: string;
  subtitle?: string;
  content: string;
  href?: string;
  mediaUrl?: string;
  isHidden?: boolean;
};

export type BuilderBlock = {
  id: string;
  subcategory: string;
  type: BlockType;
  label: string;
  badge?: string;
  title: string;
  content: string;
  imageUrl: string;
  buttonText: string;
  buttonLink: string;
  isHidden?: boolean;
  items?: BlockSubItem[];
};

export type SubCategory = {
  id: string;
  label: string;
  href?: string;
  isHidden?: boolean;
};

export type PageSection = {
  label: string;
  subcategories: SubCategory[];
  blocks: BuilderBlock[];
};

export type SiteBuilderData = Record<PageKey, PageSection>;

export const STORAGE_KEY = "tmw_page_builder_v2";

export const DEFAULT_SITE_BUILDER: SiteBuilderData =
  initialData as unknown as SiteBuilderData;

export const DEFAULT_BLOCK_IDS: Record<PageKey, string[]> = {
  home: DEFAULT_SITE_BUILDER.home.blocks.map((b) => b.id),
  services: DEFAULT_SITE_BUILDER.services.blocks.map((b) => b.id),
  "our-work": DEFAULT_SITE_BUILDER["our-work"].blocks.map((b) => b.id),
  reviews: DEFAULT_SITE_BUILDER.reviews.blocks.map((b) => b.id),
  contact: DEFAULT_SITE_BUILDER.contact.blocks.map((b) => b.id),
  global: DEFAULT_SITE_BUILDER.global.blocks.map((b) => b.id),
};

export function getVisibleBlocks(
  data: SiteBuilderData,
  page: PageKey
): BuilderBlock[] {
  const section = data[page];
  if (!section) return [];
  const hiddenSubs = new Set(
    section.subcategories.filter((s) => s.isHidden).map((s) => s.id)
  );
  return section.blocks
    .filter((b) => !b.isHidden && !hiddenSubs.has(b.subcategory))
    .map((b) => ({
      ...b,
      items: (b.items || []).filter((it) => !it.isHidden),
    }));
}

export function isVideoUrl(url?: string): boolean {
  if (!url) return false;
  return (
    /\.(mp4|webm|mov|m4v|ogg)(\?.*)?$/i.test(url.trim()) ||
    url.startsWith("data:video/")
  );
}

export function isExternalHref(href?: string): boolean {
  if (!href) return false;
  return /^(https?:|tel:|mailto:)/i.test(href.trim());
}
