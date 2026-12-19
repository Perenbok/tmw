"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Link2,
  Download,
  Upload,
  RotateCcw,
  FolderPlus,
} from "lucide-react";
import initialData from "@/data/siteBuilder.json";
import { SimpleRichEditor } from "./SimpleRichEditor";

export type PageKey = "home" | "services" | "our-work" | "reviews" | "contact" | "global";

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

const STORAGE_KEY = "tmw_page_builder_v2";
const TOKEN_KEY = "tmw_github_token";
const GITHUB_REPO = "Perenbok/tmw";
const GITHUB_FILE_PATH = "src/data/siteBuilder.json";

const PAGE_TABS: { id: PageKey; label: string }[] = [
  { id: "home", label: "HOME" },
  { id: "services", label: "SERVICES" },
  { id: "our-work", label: "OUR WORK" },
  { id: "reviews", label: "REVIEWS" },
  { id: "contact", label: "CONTACT" },
  { id: "global", label: "MENU & FOOTER" },
];

const SITE_VIDEOS = [
  { label: "011 Welding", url: "/tmw/videos/011_welding.mp4" },
  { label: "02 Steel", url: "/tmw/videos/02_steel.mp4" },
  { label: "03 Cut", url: "/tmw/videos/03_cut.mp4" },
];

const LINK_PRESETS = [
  { label: "Home (/)", href: "/" },
  { label: "Services (/services)", href: "/services" },
  { label: "01 Structural Steel", href: "/services/structural-steel" },
  { label: "02 Fabrication", href: "/services/fabrication" },
  { label: "03 Structural Erection", href: "/services/structural-erection" },
  { label: "04 Misc Metal", href: "/services/misc-metal-fabrication-installation" },
  { label: "05 Onsite Welding", href: "/services/onsite-welding" },
  { label: "Our Work (/our-work)", href: "/our-work" },
  { label: "Work: Structural Steel", href: "/our-work/structural-steel" },
  { label: "Work: Fabrication", href: "/our-work/fabrication" },
  { label: "Work: Erection", href: "/our-work/structural-erection" },
  { label: "Work: Misc Metal", href: "/our-work/misc-metal-fabrication-installation" },
  { label: "Work: Onsite Welding", href: "/our-work/onsite-welding" },
  { label: "Reviews (/reviews)", href: "/reviews" },
  { label: "Contact (/contact)", href: "/contact" },
  { label: "Call (813) 755-7411", href: "tel:+18137557411" },
];

const SUB_LABEL_EN: Record<string, string> = {
  "Hero / Слайды": "Hero / Slides",
  "Преимущества": "Advantages",
  "Категории и ссылки": "Categories & Links",
  "Отзывы": "Reviews",
  "Зоны / CTA": "Areas / CTA",
  "Обзор / FAQ": "Overview / FAQ",
  "Обзор / Ссылки": "Overview / Links",
  "Заголовок / Рейтинг": "Header / Rating",
  "Список отзывов": "Reviews List",
  "CTA / Оставить отзыв": "CTA / Leave Review",
  "Контакты и график": "Contacts & Hours",
  "Форма заявки": "Quote Form",
  "Зоны выезда (GEO)": "Service Areas (GEO)",
  "FAQ контакты": "Contact FAQ",
  "Шапка и меню": "Header & Menu",
  "Подвал и ссылки": "Footer & Links",
};

const BLOCK_LABEL_EN: Record<string, string> = {
  "Hero / Первый экран и слайды (01–03)": "Hero / Slides (01–03)",
  "Преимущества (4 буллета)": "Advantages (4 Bullets)",
  "Ссылки на категории услуг (01–05)": "Service Category Links (01–05)",
  "Our Work — ссылки на категории галерей": "Our Work — Gallery Category Links",
  "Отзывы клиентов (Featured)": "Client Reviews (Featured)",
  "FAQ — Частые вопросы": "FAQ — Frequently Asked Questions",
  "Зоны обслуживания (GEO) и финальный CTA": "Service Areas (GEO) & Final CTA",
  "Навигация по всем категориям услуг (01–05)": "All Service Categories Nav (01–05)",
  "01 / Structural Steel — детальный блок": "01 / Structural Steel — Detail Block",
  "02 / Fabrication — детальный блок": "02 / Fabrication — Detail Block",
  "03 / Structural Erection — детальный блок": "03 / Structural Erection — Detail Block",
  "05 / Onsite Welding — детальный блок": "05 / Onsite Welding — Detail Block",
  "FAQ по услугам": "Services FAQ",
  "Ссылки на категории галереи (01–05)": "Gallery Category Links (01–05)",
  "01 / Structural Steel — Галерея (3 фото)": "01 / Structural Steel — Gallery (3 Photos)",
  "02 / Fabrication — Галерея (3 фото)": "02 / Fabrication — Gallery (3 Photos)",
  "03 / Structural Erection — Галерея (3 фото)": "03 / Structural Erection — Gallery (3 Photos)",
  "04 / Misc Metal — Галерея (3 фото)": "04 / Misc Metal — Gallery (3 Photos)",
  "05 / Onsite Welding — Галерея (3 фото)": "05 / Onsite Welding — Gallery (3 Photos)",
  "Заголовок страницы отзывов": "Reviews Page Header",
  "Все отзывы клиентов (4)": "All Client Reviews (4)",
  "CTA после отзывов": "Post-Reviews CTA",
  "Контакты, адрес базы и график работы": "Contacts, Shop Address & Hours",
  "Блок формы Get a Quote / Free Estimate": "Get a Quote / Free Estimate Form Block",
  "Города и районы обслуживания (GEO)": "Service Areas & Cities (GEO)",
  "FAQ перед заказом": "Dispatch FAQ",
  "Верхнее меню сайта и ссылки категорий": "Top Header Menu & Category Links",
  "Подвал (Footer) — контакты и ссылки": "Footer — Contacts & Links",
};

const COPY = {
  ru: {
    preview: "↗ Превью",
    importBtn: "Импорт",
    resetTitle: "Сбросить к базовым блокам",
    ghTokenLabel: "GitHub Token",
    saveGh: "Сохранить в GitHub →",
    savingGh: "Сохранение...",
    subcategories: "Подкатегории:",
    all: "Все",
    addSub: "Подкатегория",
    hiddenToggle: "Скрытые",
    addBlock: "Блок",
    newSubNamePlaceholder: "Название подкатегории (напр. 06 Plasma Cutting)",
    newSubHrefPlaceholder: (page: string) => `Ссылка (напр. /${page}/plasma-cutting)`,
    createBtn: "Создать",
    emptyBlocks: "В этой подкатегории пока нет блоков. Выберите тип блока сверху и нажмите «+ Блок».",
    hiddenBadge: "СКРЫТО",
    subHiddenBadge: "ПОДКАТ. СКРЫТА",
    showSubTitle: "Показать подкатегорию",
    hideSubTitle: "Скрыть подкатегорию",
    deleteSubTitle: "Удалить подкатегорию",
    showBlockTitle: "Показать блок",
    hideBlockTitle: "Скрыть блок",
    moveUpTitle: "Вверх",
    moveDownTitle: "Вниз",
    deleteTitle: "Удалить",
    blockItems: "Элементы блока",
    selectBlockHint:
      "Кликните на любой блок слева, чтобы редактировать его текст, ссылки, фото/видео, подкатегорию, видимость и все вложенные элементы (FAQ, категории, слайды, отзывы, фото).",
    inspectorTitle: "Редактор блока",
    stateHidden: "Скрыт",
    stateVisible: "Видим",
    fieldSubcategory: "Подкатегория",
    fieldBlockType: "Тип блока",
    fieldBlockLabel: "Название блока (в админке)",
    fieldBadge: "Верхний бейдж / код",
    badgePlaceholder: "Напр. SRV-01 или FAQ",
    fieldHeading: "Заголовок",
    fieldText: "Текст (простой редактор)",
    fieldMedia: "Фото или Видео (URL / .mp4 / файл)",
    mediaPlaceholder: "/tmw/videos/011_welding.mp4 или /tmw/images/...",
    clearBtn: "Очистить",
    fieldBtnText: "Текст кнопки",
    fieldBtnLink: "Ссылка кнопки",
    subItemsHeader: "Элементы / подпункты",
    noSubItems:
      "Нет вложенных элементов. Нажмите кнопку выше, чтобы добавить вопрос FAQ, ссылку категории, фото или отзыв.",
    itemFallback: "Элемент",
    hiddenSuffix: " (СКРЫТО)",
    showItemTitle: "Показать",
    hideItemTitle: "Скрыть",
    faqQPlaceholder: "Вопрос FAQ",
    itemLabelPlaceholder: "Название / Заголовок",
    itemSubtitlePlaceholder: "Подзаголовок / Код / Роль",
    itemHrefPlaceholder: "Ссылка (/services/...)",
    faqAPlaceholder: "Ответ на вопрос",
    itemContentPlaceholder: "Описание / Текст / Спецификация",
    itemMediaPlaceholder: "URL фото/видео (необязательно)",
    msgSubExists: "Подкатегория с таким ID уже существует",
    msgSubAdded: (label: string) => `Подкатегория «${label}» добавлена`,
    msgSubVis: "Видимость подкатегории обновлена",
    msgSubDeleted: (label: string) => `Подкатегория «${label}» удалена`,
    confirmDeleteSub: (label: string) =>
      `Удалить подкатегорию «${label}»? Её блоки переместятся в первую оставшуюся подкатегорию.`,
    msgBlockAdded: "Блок добавлен",
    msgBlockDeleted: "Блок удалён",
    msgBlockShown: "Блок показан",
    msgBlockHidden: "Блок скрыт",
    confirmDeleteBlock: "Удалить этот блок вместе со всеми его элементами?",
    msgItemAdded: "Элемент добавлен",
    msgItemDeleted: "Элемент удалён",
    confirmDeleteItem: "Удалить этот элемент?",
    msgVideoLoaded: "Видео загружено",
    msgImageLoaded: "Изображение загружено",
    msgItemVideoLoaded: "Видео элемента обновлено",
    msgItemImageLoaded: "Фото элемента обновлено",
    msgJsonDownloaded: "siteBuilder.json скачан",
    msgJsonInvalid: "Неверный формат JSON",
    msgJsonImported: "JSON успешно импортирован",
    msgJsonError: "Ошибка чтения JSON файла",
    confirmReset: "Сбросить все правки в конструкторе к базовому siteBuilder.json из репозитория?",
    msgReset: "Конструктор сброшен к базовым блокам",
    msgNeedToken: "Укажите GitHub Token",
    msgGhSaved: "Сохранено в GitHub! Сайт пересоберётся за ~1 мин.",
    msgGhError: (err: string) => `Ошибка GitHub: ${err}`,
    msgGhFallback: "не удалось сохранить",
    newBlockPrefix: "Новый блок",
    newHeading: "НОВЫЙ ЗАГОЛОВОК",
    newTextHtml: "<p>Введите текст блока...</p>",
    newFaqQ: "Новый вопрос?",
    newFaqA: "Введите ответ на вопрос.",
    newCatLabel: "НОВАЯ КАТЕГОРИЯ",
    newCatDesc: "Описание категории.",
    newMenuLabel: "НОВЫЙ ПУНКТ",
    newReviewAuthor: "ИМЯ КЛИЕНТА",
    newReviewText: "Текст отзыва.",
    newItemLabel: "Новый элемент",
    blockTypes: {
      hero: "Hero / Слайды",
      features: "Преимущества / Сетка",
      categories: "Категории и ссылки",
      gallery: "Галерея (фото/видео)",
      reviews: "Отзывы клиентов",
      faq: "FAQ (вопрос/ответ)",
      menu: "Меню / Навигация",
      contact: "Контакты",
      cta: "CTA / Призыв",
      text: "Текстовый блок",
    } as Record<BlockType, string>,
    subItemBtns: {
      faq: "+ Добавить вопрос FAQ",
      categories: "+ Добавить категорию / ссылку",
      gallery: "+ Добавить фото / видео",
      reviews: "+ Добавить отзыв",
      hero: "+ Добавить слайд",
      menu: "+ Добавить пункт меню",
      default: "+ Добавить элемент",
    },
  },
  en: {
    preview: "↗ Preview",
    importBtn: "Import",
    resetTitle: "Reset to default blocks",
    ghTokenLabel: "GitHub Token",
    saveGh: "Save to GitHub →",
    savingGh: "Saving...",
    subcategories: "Subcategories:",
    all: "All",
    addSub: "Subcategory",
    hiddenToggle: "Hidden",
    addBlock: "Block",
    newSubNamePlaceholder: "Subcategory name (e.g. 06 Plasma Cutting)",
    newSubHrefPlaceholder: (page: string) => `Link (e.g. /${page}/plasma-cutting)`,
    createBtn: "Create",
    emptyBlocks: "No blocks in this subcategory yet. Pick a block type above and click “+ Block”.",
    hiddenBadge: "HIDDEN",
    subHiddenBadge: "SUBCAT. HIDDEN",
    showSubTitle: "Show subcategory",
    hideSubTitle: "Hide subcategory",
    deleteSubTitle: "Delete subcategory",
    showBlockTitle: "Show block",
    hideBlockTitle: "Hide block",
    moveUpTitle: "Move up",
    moveDownTitle: "Move down",
    deleteTitle: "Delete",
    blockItems: "Block Items",
    selectBlockHint:
      "Click any block on the left to edit its text, links, photo/video, subcategory, visibility, and all nested items (FAQ, categories, slides, reviews, photos).",
    inspectorTitle: "Block Editor",
    stateHidden: "Hidden",
    stateVisible: "Visible",
    fieldSubcategory: "Subcategory",
    fieldBlockType: "Block Type",
    fieldBlockLabel: "Block Label (in admin)",
    fieldBadge: "Top Badge / Code",
    badgePlaceholder: "E.g. SRV-01 or FAQ",
    fieldHeading: "Heading",
    fieldText: "Text (simple editor)",
    fieldMedia: "Photo or Video (URL / .mp4 / file)",
    mediaPlaceholder: "/tmw/videos/011_welding.mp4 or /tmw/images/...",
    clearBtn: "Clear",
    fieldBtnText: "Button Text",
    fieldBtnLink: "Button Link",
    subItemsHeader: "Items / Sub-items",
    noSubItems:
      "No nested items yet. Click the button above to add an FAQ item, category link, photo, or review.",
    itemFallback: "Item",
    hiddenSuffix: " (HIDDEN)",
    showItemTitle: "Show",
    hideItemTitle: "Hide",
    faqQPlaceholder: "FAQ question",
    itemLabelPlaceholder: "Title / Heading",
    itemSubtitlePlaceholder: "Subtitle / Code / Role",
    itemHrefPlaceholder: "Link (/services/...)",
    faqAPlaceholder: "Answer",
    itemContentPlaceholder: "Description / Text / Spec",
    itemMediaPlaceholder: "Photo/video URL (optional)",
    msgSubExists: "A subcategory with this ID already exists",
    msgSubAdded: (label: string) => `Subcategory “${label}” added`,
    msgSubVis: "Subcategory visibility updated",
    msgSubDeleted: (label: string) => `Subcategory “${label}” deleted`,
    confirmDeleteSub: (label: string) =>
      `Delete subcategory “${label}”? Its blocks will move to the first remaining subcategory.`,
    msgBlockAdded: "Block added",
    msgBlockDeleted: "Block deleted",
    msgBlockShown: "Block shown",
    msgBlockHidden: "Block hidden",
    confirmDeleteBlock: "Delete this block along with all its items?",
    msgItemAdded: "Item added",
    msgItemDeleted: "Item deleted",
    confirmDeleteItem: "Delete this item?",
    msgVideoLoaded: "Video uploaded",
    msgImageLoaded: "Image uploaded",
    msgItemVideoLoaded: "Item video updated",
    msgItemImageLoaded: "Item photo updated",
    msgJsonDownloaded: "siteBuilder.json downloaded",
    msgJsonInvalid: "Invalid JSON format",
    msgJsonImported: "JSON imported successfully",
    msgJsonError: "Failed to read JSON file",
    confirmReset: "Reset all builder edits back to the default siteBuilder.json from the repo?",
    msgReset: "Builder reset to default blocks",
    msgNeedToken: "Enter your GitHub Token",
    msgGhSaved: "Saved to GitHub! Site will rebuild in ~1 min.",
    msgGhError: (err: string) => `GitHub error: ${err}`,
    msgGhFallback: "failed to save",
    newBlockPrefix: "New block",
    newHeading: "NEW HEADING",
    newTextHtml: "<p>Enter block text...</p>",
    newFaqQ: "New question?",
    newFaqA: "Enter the answer here.",
    newCatLabel: "NEW CATEGORY",
    newCatDesc: "Category description.",
    newMenuLabel: "NEW MENU ITEM",
    newReviewAuthor: "CLIENT NAME",
    newReviewText: "Review text.",
    newItemLabel: "New item",
    blockTypes: {
      hero: "Hero / Slides",
      features: "Advantages / Grid",
      categories: "Categories & Links",
      gallery: "Gallery (photo/video)",
      reviews: "Client Reviews",
      faq: "FAQ (Q&A)",
      menu: "Menu / Navigation",
      contact: "Contacts",
      cta: "CTA / Callout",
      text: "Text Block",
    } as Record<BlockType, string>,
    subItemBtns: {
      faq: "+ Add FAQ Item",
      categories: "+ Add Category / Link",
      gallery: "+ Add Photo / Video",
      reviews: "+ Add Review",
      hero: "+ Add Slide",
      menu: "+ Add Menu Item",
      default: "+ Add Item",
    },
  },
};


function compressImageToDataUrl(file: File, maxWidth = 960, quality = 0.72): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read failed"));
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      if (!file.type.startsWith("image/") || file.type === "image/svg+xml" || file.type === "image/gif") {
        resolve(result);
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(result);
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

function isVideoUrl(url?: string): boolean {
  if (!url) return false;
  return /\.(mp4|webm|mov|m4v|ogg)(\?.*)?$/i.test(url.trim()) || url.startsWith("data:video/");
}

function makeSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-zа-яё0-9]+/gi, "-")
    .replace(/^-+|-+$/g, "");
}

function toBase64Utf8(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function displaySubLabel(label: string, lang: "ru" | "en"): string {
  return lang === "en" ? SUB_LABEL_EN[label] || label : label;
}

function displayBlockLabel(label: string, lang: "ru" | "en"): string {
  return lang === "en" ? BLOCK_LABEL_EN[label] || label : label;
}

export default function PageBuilder({
  initialPage = "home",
  lang = "ru",
}: {
  initialPage?: PageKey;
  lang?: "ru" | "en";
}) {
  const t = COPY[lang];
  const [data, setData] = useState<SiteBuilderData>(
    initialData as unknown as SiteBuilderData
  );
  const [activePage, setActivePage] = useState<PageKey>(initialPage);
  const [activeSubCat, setActiveSubCat] = useState<string>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [newBlockType, setNewBlockType] = useState<BlockType>("text");
  const [newSubName, setNewSubName] = useState("");
  const [newSubHref, setNewSubHref] = useState("");
  const [showAddSub, setShowAddSub] = useState(false);
  const [showHidden, setShowHidden] = useState(true);
  const [statusMsg, setStatusMsg] = useState("");

  const [showGithub, setShowGithub] = useState(false);
  const [ghToken, setGhToken] = useState("");
  const [savingGh, setSavingGh] = useState(false);

  const importRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setActivePage(initialPage);
    setActiveSubCat("all");
    setSelectedId(null);
  }, [initialPage]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<SiteBuilderData>;
        const defaults = initialData as unknown as SiteBuilderData;
        const merged: SiteBuilderData = {
          home: parsed.home || defaults.home,
          services: parsed.services || defaults.services,
          "our-work": parsed["our-work"] || defaults["our-work"],
          reviews: parsed.reviews || defaults.reviews,
          contact: parsed.contact || defaults.contact,
          global: parsed.global || defaults.global,
        };
        setData(merged);
      }
      const savedToken = localStorage.getItem(TOKEN_KEY);
      if (savedToken) setGhToken(savedToken);
    } catch {}
  }, []);

  const currentSection = data[activePage];
  const allBlocks = currentSection.blocks;
  const visibleSubCats = currentSection.subcategories;

  const filteredBlocks = allBlocks.filter((b) => {
    if (activeSubCat !== "all" && b.subcategory !== activeSubCat) return false;
    if (!showHidden && b.isHidden) return false;
    return true;
  });

  const selectedBlock = allBlocks.find((b) => b.id === selectedId) || null;
  const totalHiddenBlocks = allBlocks.filter((b) => b.isHidden).length;

  function notify(msg: string) {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(""), 3000);
  }

  function persist(next: SiteBuilderData, msg?: string) {
    setData(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      notify(
        lang === "en"
          ? "Storage limit reached! Use /tmw/images/... URL or smaller photo."
          : "Превышен лимит памяти браузера! Используйте URL (/tmw/images/...) или фото поменьше."
      );
      return;
    }
    if (msg) notify(msg);
  }

  function updateSection(patch: Partial<PageSection>, msg?: string) {
    const next: SiteBuilderData = {
      ...data,
      [activePage]: {
        ...currentSection,
        ...patch,
      },
    };
    persist(next, msg);
  }

  function addSubCategory(e: React.FormEvent) {
    e.preventDefault();
    const label = newSubName.trim();
    if (!label) return;
    const id = makeSlug(label) || `sub-${Date.now()}`;
    if (visibleSubCats.some((s) => s.id === id)) {
      notify(t.msgSubExists);
      return;
    }
    const nextSubs = [
      ...visibleSubCats,
      { id, label, href: newSubHref.trim() || `/${activePage}/${id}`, isHidden: false },
    ];
    updateSection({ subcategories: nextSubs }, t.msgSubAdded(label));
    setNewSubName("");
    setNewSubHref("");
    setShowAddSub(false);
    setActiveSubCat(id);
  }

  function toggleSubCategoryHidden(subId: string) {
    const nextSubs = visibleSubCats.map((s) =>
      s.id === subId ? { ...s, isHidden: !s.isHidden } : s
    );
    updateSection({ subcategories: nextSubs }, t.msgSubVis);
  }

  function deleteSubCategory(subId: string, label: string) {
    if (!confirm(t.confirmDeleteSub(displaySubLabel(label, lang)))) {
      return;
    }
    const nextSubs = visibleSubCats.filter((s) => s.id !== subId);
    const fallbackSub = nextSubs[0]?.id || "general";
    const nextBlocks = allBlocks.map((b) =>
      b.subcategory === subId ? { ...b, subcategory: fallbackSub } : b
    );
    updateSection(
      { subcategories: nextSubs, blocks: nextBlocks },
      t.msgSubDeleted(displaySubLabel(label, lang))
    );
    if (activeSubCat === subId) setActiveSubCat("all");
  }

  function addBlock() {
    const targetSub =
      activeSubCat !== "all" ? activeSubCat : visibleSubCats[0]?.id || "general";
    const id = `${activePage}-${Date.now()}`;
    const defaultItems: BlockSubItem[] =
      newBlockType === "faq"
        ? [{ id: `q-${Date.now()}`, label: t.newFaqQ, subtitle: "FAQ", content: t.newFaqA, href: "", isHidden: false }]
        : newBlockType === "categories"
        ? [{ id: `c-${Date.now()}`, label: t.newCatLabel, subtitle: "CAT", content: t.newCatDesc, href: `/${activePage}`, mediaUrl: "", isHidden: false }]
        : newBlockType === "menu"
        ? [{ id: `m-${Date.now()}`, label: t.newMenuLabel, subtitle: "LINK", content: "", href: "/", isHidden: false }]
        : newBlockType === "reviews"
        ? [{ id: `r-${Date.now()}`, label: t.newReviewAuthor, subtitle: "5.0 ★ GOOGLE REVIEW", content: t.newReviewText, href: "", isHidden: false }]
        : [];

    const newBlock: BuilderBlock = {
      id,
      subcategory: targetSub,
      type: newBlockType,
      label: `${t.newBlockPrefix} (${newBlockType.toUpperCase()})`,
      badge: "",
      title: newBlockType === "faq" ? "FAQ" : t.newHeading,
      content: t.newTextHtml,
      imageUrl: "",
      buttonText: "",
      buttonLink: "",
      isHidden: false,
      items: defaultItems,
    };
    updateSection({ blocks: [...allBlocks, newBlock] }, t.msgBlockAdded);
    setSelectedId(id);
  }

  function updateBlock(id: string, patch: Partial<BuilderBlock>, msg?: string) {
    const nextBlocks = allBlocks.map((b) => (b.id === id ? { ...b, ...patch } : b));
    updateSection({ blocks: nextBlocks }, msg);
  }

  function deleteBlock(id: string) {
    if (!confirm(t.confirmDeleteBlock)) return;
    const nextBlocks = allBlocks.filter((b) => b.id !== id);
    updateSection({ blocks: nextBlocks }, t.msgBlockDeleted);
    if (selectedId === id) setSelectedId(null);
  }

  function moveBlock(blockId: string, dir: -1 | 1) {
    const idx = allBlocks.findIndex((b) => b.id === blockId);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= allBlocks.length) return;
    const copy = [...allBlocks];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    updateSection({ blocks: copy });
  }

  function handleBlockMediaUpload(file: File | null, blockId: string) {
    if (!file) return;
    if (file.type.startsWith("video/")) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          updateBlock(blockId, { imageUrl: reader.result }, t.msgVideoLoaded);
        }
      };
      reader.readAsDataURL(file);
      return;
    }
    compressImageToDataUrl(file)
      .then((dataUrl) => updateBlock(blockId, { imageUrl: dataUrl }, t.msgImageLoaded))
      .catch(() => notify(lang === "en" ? "Failed to load image" : "Ошибка загрузки фото"));
  }

  function addSubItem(block: BuilderBlock) {
    const items = block.items || [];
    const newItem: BlockSubItem = {
      id: `item-${Date.now()}`,
      label:
        block.type === "faq"
          ? t.newFaqQ
          : block.type === "categories"
          ? t.newCatLabel
          : block.type === "menu"
          ? t.newMenuLabel
          : block.type === "reviews"
          ? t.newReviewAuthor
          : t.newItemLabel,
      subtitle:
        block.type === "reviews"
          ? "5.0 ★ GOOGLE REVIEW"
          : block.type === "faq"
          ? "FAQ"
          : block.type === "gallery"
          ? "TAMPA, FL"
          : "",
      content:
        block.type === "faq"
          ? t.newFaqA
          : block.type === "reviews"
          ? t.newReviewText
          : "",
      href: block.type === "categories" || block.type === "menu" ? "/" : "",
      mediaUrl: "",
      isHidden: false,
    };
    updateBlock(block.id, { items: [...items, newItem] }, t.msgItemAdded);
  }

  function updateSubItem(
    block: BuilderBlock,
    itemId: string,
    patch: Partial<BlockSubItem>
  ) {
    const nextItems = (block.items || []).map((it) =>
      it.id === itemId ? { ...it, ...patch } : it
    );
    updateBlock(block.id, { items: nextItems });
  }

  function deleteSubItem(block: BuilderBlock, itemId: string) {
    if (!confirm(t.confirmDeleteItem)) return;
    const nextItems = (block.items || []).filter((it) => it.id !== itemId);
    updateBlock(block.id, { items: nextItems }, t.msgItemDeleted);
  }

  function moveSubItem(block: BuilderBlock, index: number, dir: -1 | 1) {
    const items = [...(block.items || [])];
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    [items[index], items[target]] = [items[target], items[index]];
    updateBlock(block.id, { items });
  }

  function handleSubItemMediaUpload(
    file: File | null,
    block: BuilderBlock,
    itemId: string
  ) {
    if (!file) return;
    if (file.type.startsWith("video/")) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          updateSubItem(block, itemId, { mediaUrl: reader.result });
          notify(t.msgItemVideoLoaded);
        }
      };
      reader.readAsDataURL(file);
      return;
    }
    compressImageToDataUrl(file)
      .then((dataUrl) => {
        updateSubItem(block, itemId, { mediaUrl: dataUrl });
        notify(t.msgItemImageLoaded);
      })
      .catch(() => notify(lang === "en" ? "Failed to load image" : "Ошибка загрузки фото"));
  }

  function downloadJson() {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "siteBuilder.json";
    a.click();
    URL.revokeObjectURL(url);
    notify(t.msgJsonDownloaded);
  }

  function handleImportJson(file: File | null) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as SiteBuilderData;
        if (!parsed.home || !parsed.services) {
          notify(t.msgJsonInvalid);
          return;
        }
        persist(parsed, t.msgJsonImported);
        setSelectedId(null);
      } catch {
        notify(t.msgJsonError);
      }
    };
    reader.readAsText(file);
  }

  function handleReset() {
    if (!confirm(t.confirmReset)) return;
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
    setData(initialData as unknown as SiteBuilderData);
    setActiveSubCat("all");
    setSelectedId(null);
    notify(t.msgReset);
  }

  async function saveToGitHub() {
    const token = ghToken.trim();
    if (!token) {
      notify(t.msgNeedToken);
      return;
    }
    try {
      setSavingGh(true);
      localStorage.setItem(TOKEN_KEY, token);
      const apiUrl = `https://api.github.com/repos/${GITHUB_REPO}/contents/${GITHUB_FILE_PATH}`;
      const getRes = await fetch(apiUrl, {
        headers: { Authorization: `Bearer ${token}` },
      });
      let sha: string | undefined;
      if (getRes.ok) {
        const meta = (await getRes.json()) as { sha?: string };
        sha = meta.sha;
      }
      const content = toBase64Utf8(JSON.stringify(data, null, 2));
      const putRes = await fetch(apiUrl, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: "Update siteBuilder.json from admin page builder",
          content,
          sha,
          branch: "main",
        }),
      });
      if (!putRes.ok) {
        const errText = await putRes.text();
        throw new Error(errText || `HTTP ${putRes.status}`);
      }
      notify(t.msgGhSaved);
    } catch (err) {
      notify(t.msgGhError(err instanceof Error ? err.message : t.msgGhFallback));
    } finally {
      setSavingGh(false);
    }
  }

  function getSubLabel(subId: string): string {
    const found = visibleSubCats.find((s) => s.id === subId);
    return found ? displaySubLabel(found.label, lang) : subId;
  }

  function getSubItemBtnLabel(type: BlockType): string {
    return t.subItemBtns[type as keyof typeof t.subItemBtns] || t.subItemBtns.default;
  }

  const blockTypeKeys = Object.keys(t.blockTypes) as BlockType[];

  return (
    <div className="space-y-4 font-mono">
      {/* Main Category Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-carbon pb-3">
        <div className="flex flex-wrap gap-1.5">
          {PAGE_TABS.map((tabItem) => {
            const count = data[tabItem.id].blocks.length;
            return (
              <button
                key={tabItem.id}
                type="button"
                onClick={() => {
                  setActivePage(tabItem.id);
                  setActiveSubCat("all");
                  setSelectedId(null);
                }}
                className={`px-3 py-2 text-[11px] font-bold uppercase border border-carbon cursor-pointer transition-colors ${
                  activePage === tabItem.id
                    ? "bg-acid text-carbon shadow-[3px_3px_0px_#141414]"
                    : "bg-white hover:bg-acid/40"
                }`}
              >
                {tabItem.label} <span className="opacity-60">({count})</span>
              </button>
            );
          })}
        </div>

        {/* Actions: Preview / GitHub / JSON / Import / Reset */}
        <div className="flex flex-wrap gap-1.5">
          <Link
            href="/builder-preview"
            target="_blank"
            className="inline-flex items-center gap-1 px-2.5 py-2 text-[11px] font-bold uppercase bg-acid border border-carbon hover:bg-carbon hover:text-acid"
          >
            {t.preview}
          </Link>
          <button
            type="button"
            onClick={() => setShowGithub((v) => !v)}
            className="inline-flex items-center gap-1 px-2.5 py-2 text-[11px] font-bold uppercase bg-white border border-carbon hover:bg-acid cursor-pointer"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.04 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.58.23 2.75.11 3.04.74.81 1.19 1.84 1.19 3.1 0 4.43-2.7 5.41-5.27 5.69.41.36.78 1.06.78 2.14 0 1.55-.01 2.79-.01 3.17 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
            </svg>{" "}
            GitHub
          </button>
          <button
            type="button"
            onClick={downloadJson}
            className="inline-flex items-center gap-1 px-2.5 py-2 text-[11px] font-bold uppercase bg-white border border-carbon hover:bg-acid cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> JSON
          </button>
          <button
            type="button"
            onClick={() => importRef.current?.click()}
            className="inline-flex items-center gap-1 px-2.5 py-2 text-[11px] font-bold uppercase bg-white border border-carbon hover:bg-acid cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" /> {t.importBtn}
          </button>
          <input
            ref={importRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => handleImportJson(e.target.files?.[0] || null)}
          />
          <button
            type="button"
            onClick={handleReset}
            title={t.resetTitle}
            className="inline-flex items-center gap-1 px-2.5 py-2 text-[11px] font-bold uppercase bg-white border border-carbon hover:bg-red-600 hover:text-white cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* GitHub Panel */}
      {showGithub && (
        <div className="border-2 border-carbon bg-concrete/30 p-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-bold uppercase">
            {t.ghTokenLabel} ({GITHUB_REPO}):
          </span>
          <input
            type="password"
            value={ghToken}
            onChange={(e) => setGhToken(e.target.value)}
            placeholder="ghp_..."
            className="flex-1 min-w-[200px] border border-carbon bg-white px-2.5 py-1.5"
          />
          <button
            type="button"
            disabled={savingGh}
            onClick={saveToGitHub}
            className="px-4 py-1.5 bg-carbon text-acid border border-carbon font-bold uppercase cursor-pointer disabled:opacity-50"
          >
            {savingGh ? t.savingGh : t.saveGh}
          </button>
        </div>
      )}

      {/* Subcategories & Filters */}
      <div className="border border-carbon bg-concrete/25 p-3 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-bold uppercase opacity-70 mr-1">
              {t.subcategories}
            </span>
            <button
              type="button"
              onClick={() => setActiveSubCat("all")}
              className={`px-2.5 py-1 text-[10px] font-bold uppercase border border-carbon cursor-pointer ${
                activeSubCat === "all" ? "bg-carbon text-acid" : "bg-white hover:bg-acid/40"
              }`}
            >
              {t.all} ({allBlocks.length})
            </button>

            {visibleSubCats.map((sub) => {
              const subCount = allBlocks.filter((b) => b.subcategory === sub.id).length;
              const isSelectedSub = activeSubCat === sub.id;
              return (
                <div
                  key={sub.id}
                  className={`inline-flex items-center border border-carbon ${
                    sub.isHidden ? "opacity-55 border-dashed bg-white" : isSelectedSub ? "bg-acid" : "bg-white"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveSubCat(sub.id)}
                    className={`px-2.5 py-1 text-[10px] font-bold uppercase cursor-pointer ${
                      sub.isHidden ? "line-through" : ""
                    }`}
                  >
                    {displaySubLabel(sub.label, lang)} ({subCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleSubCategoryHidden(sub.id)}
                    title={sub.isHidden ? t.showSubTitle : t.hideSubTitle}
                    className="px-1.5 py-1 border-l border-carbon/30 hover:bg-carbon hover:text-acid cursor-pointer"
                  >
                    {sub.isHidden ? <EyeOff className="w-3 h-3 text-red-600" /> : <Eye className="w-3 h-3" />}
                  </button>
                  {visibleSubCats.length > 1 && (
                    <button
                      type="button"
                      onClick={() => deleteSubCategory(sub.id, sub.label)}
                      title={t.deleteSubTitle}
                      className="px-1.5 py-1 border-l border-carbon/30 hover:bg-red-600 hover:text-white cursor-pointer"
                    >
                      ✕
                    </button>
                  )}
                </div>
              );
            })}

            <button
              type="button"
              onClick={() => setShowAddSub((v) => !v)}
              className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-bold uppercase border border-dashed border-carbon bg-white hover:bg-acid cursor-pointer"
            >
              <FolderPlus className="w-3 h-3" /> {t.addSub}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1 text-[10px] font-bold uppercase cursor-pointer">
              <input
                type="checkbox"
                checked={showHidden}
                onChange={(e) => setShowHidden(e.target.checked)}
              />
              {t.hiddenToggle} ({totalHiddenBlocks})
            </label>

            <div className="inline-flex items-center gap-1">
              <select
                value={newBlockType}
                onChange={(e) => setNewBlockType(e.target.value as BlockType)}
                className="border border-carbon bg-white px-2 py-1.5 text-[10px] font-bold uppercase"
              >
                {blockTypeKeys.map((typeKey) => (
                  <option key={typeKey} value={typeKey}>
                    {t.blockTypes[typeKey]}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={addBlock}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-[10px] font-bold uppercase bg-carbon text-acid border border-carbon cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> {t.addBlock}
              </button>
            </div>
          </div>
        </div>

        {showAddSub && (
          <form onSubmit={addSubCategory} className="flex flex-wrap gap-2 pt-2 border-t border-carbon/20 text-xs">
            <input
              required
              value={newSubName}
              onChange={(e) => setNewSubName(e.target.value)}
              placeholder={t.newSubNamePlaceholder}
              className="flex-1 min-w-[200px] border border-carbon bg-white px-2.5 py-1.5"
            />
            <input
              value={newSubHref}
              onChange={(e) => setNewSubHref(e.target.value)}
              placeholder={t.newSubHrefPlaceholder(activePage)}
              className="flex-1 min-w-[180px] border border-carbon bg-white px-2.5 py-1.5"
            />
            <button
              type="submit"
              className="px-4 py-1.5 bg-acid border border-carbon font-bold uppercase cursor-pointer"
            >
              {t.createBtn}
            </button>
          </form>
        )}
      </div>

      {statusMsg && (
        <div className="bg-acid border border-carbon px-3 py-2 text-xs font-bold">
          {statusMsg}
        </div>
      )}

      {/* Builder Canvas + Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-4">
          {filteredBlocks.length === 0 ? (
            <div className="border-2 border-dashed border-carbon/40 bg-white p-10 text-center text-xs">
              {t.emptyBlocks}
            </div>
          ) : (
            filteredBlocks.map((block, idx) => {
              const isSelected = selectedId === block.id;
              const subObj = visibleSubCats.find((s) => s.id === block.subcategory);
              const isSubHidden = Boolean(subObj?.isHidden);
              const isEffectivelyHidden = Boolean(block.isHidden) || isSubHidden;
              const items = block.items || [];

              return (
                <div
                  key={block.id}
                  onClick={() => setSelectedId(block.id)}
                  className={`border-2 bg-white transition-all cursor-pointer ${
                    isEffectivelyHidden ? "border-dashed opacity-65" : ""
                  } ${
                    isSelected
                      ? "border-carbon shadow-[5px_5px_0px_#FF6A00]"
                      : "border-carbon/35 hover:border-carbon"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-concrete/50 border-b border-carbon/20 text-[10px] uppercase">
                    <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                      <span className="font-bold">
                        {idx + 1}. {displayBlockLabel(block.label, lang)}
                      </span>
                      <span className="px-1.5 py-0.5 bg-white border border-carbon/30">
                        {block.type}
                      </span>
                      <span className="px-1.5 py-0.5 bg-carbon text-acid">
                        {getSubLabel(block.subcategory)}
                      </span>
                      {block.isHidden && (
                        <span className="px-1.5 py-0.5 bg-red-600 text-white font-bold">
                          {t.hiddenBadge}
                        </span>
                      )}
                      {!block.isHidden && isSubHidden && (
                        <span className="px-1.5 py-0.5 bg-amber-500 text-carbon font-bold">
                          {t.subHiddenBadge}
                        </span>
                      )}
                    </div>
                    <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() =>
                          updateBlock(
                            block.id,
                            { isHidden: !block.isHidden },
                            block.isHidden ? t.msgBlockShown : t.msgBlockHidden
                          )
                        }
                        title={block.isHidden ? t.showBlockTitle : t.hideBlockTitle}
                        className="px-1.5 py-0.5 border border-carbon/40 bg-white hover:bg-acid cursor-pointer inline-flex items-center"
                      >
                        {block.isHidden ? (
                          <EyeOff className="w-3 h-3 text-red-600" />
                        ) : (
                          <Eye className="w-3 h-3" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => moveBlock(block.id, -1)}
                        className="px-1.5 py-0.5 border border-carbon/40 bg-white hover:bg-acid cursor-pointer"
                        title={t.moveUpTitle}
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveBlock(block.id, 1)}
                        className="px-1.5 py-0.5 border border-carbon/40 bg-white hover:bg-acid cursor-pointer"
                        title={t.moveDownTitle}
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteBlock(block.id)}
                        className="px-1.5 py-0.5 border border-red-600 text-red-600 bg-white hover:bg-red-600 hover:text-white cursor-pointer"
                        title={t.deleteTitle}
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  <div className="p-4 space-y-3">
                    <div
                      className={
                        block.imageUrl
                          ? "grid grid-cols-1 sm:grid-cols-2 gap-4 items-center"
                          : ""
                      }
                    >
                      <div className="space-y-2">
                        {block.badge && (
                          <div className="inline-block px-2 py-0.5 text-[10px] border border-carbon/50 bg-concrete/30">
                            {block.badge}
                          </div>
                        )}
                        <h3 className="font-display text-2xl uppercase leading-none">
                          {block.title}
                        </h3>
                        <div
                          className="text-xs font-sans text-carbon/80 leading-relaxed [&_ul]:list-disc [&_ul]:pl-4 [&_a]:underline"
                          dangerouslySetInnerHTML={{ __html: block.content }}
                        />
                        {block.buttonText && (
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <span className="inline-block bg-acid border border-carbon px-3 py-1.5 text-[10px] font-bold uppercase">
                              {block.buttonText}
                            </span>
                            {block.buttonLink && (
                              <span className="text-[10px] opacity-60 inline-flex items-center gap-1">
                                <Link2 className="w-3 h-3" /> {block.buttonLink}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                      {block.imageUrl && (
                        <div className="h-40 bg-carbon border border-carbon overflow-hidden">
                          {isVideoUrl(block.imageUrl) ? (
                            <video
                              src={block.imageUrl}
                              autoPlay
                              loop
                              muted
                              playsInline
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <img
                              src={block.imageUrl}
                              alt={block.title}
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                      )}
                    </div>

                    {items.length > 0 && (
                      <div className="border-t border-carbon/15 pt-3">
                        <div className="text-[10px] font-bold uppercase opacity-60 mb-2">
                          {t.blockItems} ({items.length})
                        </div>

                        {block.type === "faq" && (
                          <div className="space-y-1.5">
                            {items.map((it) => (
                              <div
                                key={it.id}
                                className={`border border-carbon/25 p-2 text-xs bg-concrete/15 ${
                                  it.isHidden ? "opacity-45 border-dashed line-through" : ""
                                }`}
                              >
                                <div className="font-bold flex items-center justify-between gap-2">
                                  <span>Q: {it.label}</span>
                                  {it.isHidden && (
                                    <span className="text-[9px] bg-red-600 text-white px-1">
                                      {t.hiddenBadge}
                                    </span>
                                  )}
                                </div>
                                <div className="font-sans text-[11px] opacity-80 mt-0.5">
                                  A: {it.content}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {(block.type === "categories" || block.type === "gallery" || block.type === "hero") && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {items.map((it) => (
                              <div
                                key={it.id}
                                className={`border border-carbon/25 p-2 flex gap-2 items-start bg-concrete/10 ${
                                  it.isHidden ? "opacity-45 border-dashed" : ""
                                }`}
                              >
                                {it.mediaUrl && (
                                  <div className="w-12 h-12 bg-carbon shrink-0 overflow-hidden border border-carbon/30">
                                    {isVideoUrl(it.mediaUrl) ? (
                                      <video
                                        src={it.mediaUrl}
                                        muted
                                        className="w-full h-full object-cover"
                                      />
                                    ) : (
                                      <img
                                        src={it.mediaUrl}
                                        alt={it.label}
                                        className="w-full h-full object-cover"
                                      />
                                    )}
                                  </div>
                                )}
                                <div className="min-w-0 text-[10px] space-y-0.5">
                                  <div className={`font-bold truncate ${it.isHidden ? "line-through" : ""}`}>
                                    {it.label}
                                  </div>
                                  {it.subtitle && <div className="opacity-65">{it.subtitle}</div>}
                                  {it.href && (
                                    <div className="text-blue-700 truncate">{it.href}</div>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {block.type === "menu" && (
                          <div className="flex flex-wrap gap-1.5">
                            {items.map((it) => (
                              <span
                                key={it.id}
                                className={`px-2 py-1 text-[10px] border border-carbon/40 bg-concrete/20 ${
                                  it.isHidden ? "opacity-40 line-through border-dashed" : ""
                                }`}
                              >
                                <strong>{it.label}</strong>{" "}
                                {it.href && <span className="opacity-60">→ {it.href}</span>}
                              </span>
                            ))}
                          </div>
                        )}

                        {(block.type === "reviews" || block.type === "features" || block.type === "contact" || block.type === "cta" || block.type === "text") && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {items.map((it) => (
                              <div
                                key={it.id}
                                className={`border border-carbon/25 p-2 text-[10px] bg-concrete/10 ${
                                  it.isHidden ? "opacity-45 border-dashed line-through" : ""
                                }`}
                              >
                                <div className="font-bold">{it.label}</div>
                                {it.subtitle && <div className="opacity-65">{it.subtitle}</div>}
                                {it.content && (
                                  <div className="font-sans text-[11px] opacity-80 mt-0.5 line-clamp-2">
                                    {it.content}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Inspector */}
        <div className="lg:col-span-5 border-2 border-carbon bg-white p-4 shadow-[5px_5px_0px_#141414] lg:sticky lg:top-20 max-h-[85vh] overflow-y-auto">
          {!selectedBlock ? (
            <div className="text-xs text-carbon/70 py-8 text-center">
              {t.selectBlockHint}
            </div>
          ) : (
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between gap-2 border-b border-carbon pb-2">
                <span className="font-bold uppercase bg-acid px-2 py-0.5 border border-carbon">
                  {t.inspectorTitle}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updateBlock(
                      selectedBlock.id,
                      { isHidden: !selectedBlock.isHidden },
                      selectedBlock.isHidden ? t.msgBlockShown : t.msgBlockHidden
                    )
                  }
                  className={`inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold uppercase border border-carbon cursor-pointer ${
                    selectedBlock.isHidden
                      ? "bg-red-600 text-white"
                      : "bg-emerald-100 text-emerald-900"
                  }`}
                >
                  {selectedBlock.isHidden ? (
                    <>
                      <EyeOff className="w-3 h-3" /> {t.stateHidden}
                    </>
                  ) : (
                    <>
                      <Eye className="w-3 h-3" /> {t.stateVisible}
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold uppercase mb-1 text-[10px]">
                    {t.fieldSubcategory}
                  </label>
                  <select
                    value={selectedBlock.subcategory}
                    onChange={(e) =>
                      updateBlock(selectedBlock.id, { subcategory: e.target.value })
                    }
                    className="w-full border border-carbon p-2 bg-concrete/20 text-[11px]"
                  >
                    {visibleSubCats.map((sub) => (
                      <option key={sub.id} value={sub.id}>
                        {displaySubLabel(sub.label, lang)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold uppercase mb-1 text-[10px]">
                    {t.fieldBlockType}
                  </label>
                  <select
                    value={selectedBlock.type}
                    onChange={(e) =>
                      updateBlock(selectedBlock.id, {
                        type: e.target.value as BlockType,
                      })
                    }
                    className="w-full border border-carbon p-2 bg-concrete/20 text-[11px]"
                  >
                    {blockTypeKeys.map((typeKey) => (
                      <option key={typeKey} value={typeKey}>
                        {t.blockTypes[typeKey]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold uppercase mb-1 text-[10px]">
                  {t.fieldBlockLabel}
                </label>
                <input
                  value={selectedBlock.label}
                  onChange={(e) =>
                    updateBlock(selectedBlock.id, { label: e.target.value })
                  }
                  className="w-full border border-carbon p-2 bg-concrete/20"
                />
              </div>

              <div>
                <label className="block font-bold uppercase mb-1 text-[10px]">
                  {t.fieldBadge}
                </label>
                <input
                  value={selectedBlock.badge || ""}
                  onChange={(e) =>
                    updateBlock(selectedBlock.id, { badge: e.target.value })
                  }
                  placeholder={t.badgePlaceholder}
                  className="w-full border border-carbon p-2 bg-concrete/20"
                />
              </div>

              <div>
                <label className="block font-bold uppercase mb-1 text-[10px]">
                  {t.fieldHeading}
                </label>
                <input
                  value={selectedBlock.title}
                  onChange={(e) =>
                    updateBlock(selectedBlock.id, { title: e.target.value })
                  }
                  className="w-full border border-carbon p-2 bg-concrete/20 font-bold"
                />
              </div>

              <div>
                <label className="block font-bold uppercase mb-1 text-[10px]">
                  {t.fieldText}
                </label>
                <SimpleRichEditor
                  key={selectedBlock.id}
                  lang={lang}
                  value={selectedBlock.content}
                  onChange={(html) =>
                    updateBlock(selectedBlock.id, { content: html })
                  }
                />
              </div>

              <div>
                <label className="block font-bold uppercase mb-1 text-[10px]">
                  {t.fieldMedia}
                </label>
                <input
                  value={selectedBlock.imageUrl}
                  onChange={(e) =>
                    updateBlock(selectedBlock.id, { imageUrl: e.target.value })
                  }
                  placeholder={t.mediaPlaceholder}
                  className="w-full border border-carbon p-2 bg-concrete/20 mb-1.5"
                />
                <div className="flex flex-wrap gap-1 mb-1.5">
                  {SITE_VIDEOS.map((v) => (
                    <button
                      key={v.url}
                      type="button"
                      onClick={() =>
                        updateBlock(selectedBlock.id, { imageUrl: v.url })
                      }
                      className="px-2 py-1 text-[10px] border border-carbon bg-concrete/30 hover:bg-acid cursor-pointer"
                    >
                      ▶ {v.label}
                    </button>
                  ))}
                  {selectedBlock.imageUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        updateBlock(selectedBlock.id, { imageUrl: "" })
                      }
                      className="px-2 py-1 text-[10px] border border-red-600 text-red-600 bg-white hover:bg-red-600 hover:text-white cursor-pointer"
                    >
                      {t.clearBtn}
                    </button>
                  )}
                </div>
                <input
                  type="file"
                  accept="image/*,video/*"
                  onChange={(e) =>
                    handleBlockMediaUpload(
                      e.target.files?.[0] || null,
                      selectedBlock.id
                    )
                  }
                  className="w-full border border-carbon p-1.5 bg-concrete/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold uppercase mb-1 text-[10px]">
                    {t.fieldBtnText}
                  </label>
                  <input
                    value={selectedBlock.buttonText}
                    onChange={(e) =>
                      updateBlock(selectedBlock.id, {
                        buttonText: e.target.value,
                      })
                    }
                    placeholder="GET A QUOTE →"
                    className="w-full border border-carbon p-2 bg-concrete/20"
                  />
                </div>
                <div>
                  <label className="block font-bold uppercase mb-1 text-[10px]">
                    {t.fieldBtnLink}
                  </label>
                  <input
                    value={selectedBlock.buttonLink}
                    onChange={(e) =>
                      updateBlock(selectedBlock.id, {
                        buttonLink: e.target.value,
                      })
                    }
                    list="tmw-link-presets"
                    placeholder="/contact"
                    className="w-full border border-carbon p-2 bg-concrete/20"
                  />
                </div>
              </div>

              <datalist id="tmw-link-presets">
                {LINK_PRESETS.map((p) => (
                  <option key={p.href} value={p.href}>
                    {p.label}
                  </option>
                ))}
              </datalist>

              {/* Nested Items */}
              <div className="border-t-2 border-carbon pt-3 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold uppercase text-[11px]">
                    {t.subItemsHeader} ({(selectedBlock.items || []).length})
                  </span>
                  <button
                    type="button"
                    onClick={() => addSubItem(selectedBlock)}
                    className="px-2.5 py-1 text-[10px] font-bold uppercase bg-carbon text-acid border border-carbon cursor-pointer"
                  >
                    {getSubItemBtnLabel(selectedBlock.type)}
                  </button>
                </div>

                {(selectedBlock.items || []).length === 0 ? (
                  <div className="text-[11px] opacity-60 border border-dashed border-carbon/30 p-3 text-center">
                    {t.noSubItems}
                  </div>
                ) : (
                  (selectedBlock.items || []).map((it, i) => (
                    <div
                      key={it.id}
                      className={`border border-carbon p-2.5 space-y-2 bg-concrete/15 ${
                        it.isHidden ? "opacity-60 border-dashed" : ""
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 text-[10px] font-bold uppercase">
                        <span className="truncate">
                          #{i + 1} {it.label || t.itemFallback}
                          {it.isHidden ? t.hiddenSuffix : ""}
                        </span>
                        <div className="flex gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              updateSubItem(selectedBlock, it.id, {
                                isHidden: !it.isHidden,
                              })
                            }
                            className="p-1 border border-carbon/40 bg-white hover:bg-acid cursor-pointer"
                            title={it.isHidden ? t.showItemTitle : t.hideItemTitle}
                          >
                            {it.isHidden ? (
                              <EyeOff className="w-3 h-3 text-red-600" />
                            ) : (
                              <Eye className="w-3 h-3" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => moveSubItem(selectedBlock, i, -1)}
                            className="p-1 border border-carbon/40 bg-white hover:bg-acid cursor-pointer"
                            title={t.moveUpTitle}
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveSubItem(selectedBlock, i, 1)}
                            className="p-1 border border-carbon/40 bg-white hover:bg-acid cursor-pointer"
                            title={t.moveDownTitle}
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteSubItem(selectedBlock, it.id)}
                            className="p-1 border border-red-600 text-red-600 bg-white hover:bg-red-600 hover:text-white cursor-pointer"
                            title={t.deleteTitle}
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      <input
                        value={it.label}
                        onChange={(e) =>
                          updateSubItem(selectedBlock, it.id, {
                            label: e.target.value,
                          })
                        }
                        placeholder={
                          selectedBlock.type === "faq"
                            ? t.faqQPlaceholder
                            : t.itemLabelPlaceholder
                        }
                        className="w-full border border-carbon/50 bg-white p-1.5 text-[11px] font-bold"
                      />

                      <div className="grid grid-cols-2 gap-1.5">
                        <input
                          value={it.subtitle || ""}
                          onChange={(e) =>
                            updateSubItem(selectedBlock, it.id, {
                              subtitle: e.target.value,
                            })
                          }
                          placeholder={t.itemSubtitlePlaceholder}
                          className="w-full border border-carbon/50 bg-white p-1.5 text-[10px]"
                        />
                        <input
                          value={it.href || ""}
                          onChange={(e) =>
                            updateSubItem(selectedBlock, it.id, {
                              href: e.target.value,
                            })
                          }
                          list="tmw-link-presets"
                          placeholder={t.itemHrefPlaceholder}
                          className="w-full border border-carbon/50 bg-white p-1.5 text-[10px]"
                        />
                      </div>

                      <textarea
                        rows={2}
                        value={it.content}
                        onChange={(e) =>
                          updateSubItem(selectedBlock, it.id, {
                            content: e.target.value,
                          })
                        }
                        placeholder={
                          selectedBlock.type === "faq"
                            ? t.faqAPlaceholder
                            : t.itemContentPlaceholder
                        }
                        className="w-full border border-carbon/50 bg-white p-1.5 text-[11px] font-sans"
                      />

                      <div className="space-y-1">
                        <input
                          value={it.mediaUrl || ""}
                          onChange={(e) =>
                            updateSubItem(selectedBlock, it.id, {
                              mediaUrl: e.target.value,
                            })
                          }
                          placeholder={t.itemMediaPlaceholder}
                          className="w-full border border-carbon/50 bg-white p-1.5 text-[10px]"
                        />
                        <input
                          type="file"
                          accept="image/*,video/*"
                          onChange={(e) =>
                            handleSubItemMediaUpload(
                              e.target.files?.[0] || null,
                              selectedBlock,
                              it.id
                            )
                          }
                          className="w-full border border-carbon/50 bg-white p-1 text-[10px]"
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
