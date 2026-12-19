"use client";

import Link from "next/link";

import { useEffect, useRef, useState } from "react";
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

const BLOCK_TYPE_OPTIONS: { id: BlockType; label: string }[] = [
  { id: "hero", label: "Hero / Слайды" },
  { id: "features", label: "Преимущества / Сетка" },
  { id: "categories", label: "Категории и ссылки" },
  { id: "gallery", label: "Галерея (фото/видео)" },
  { id: "reviews", label: "Отзывы клиентов" },
  { id: "faq", label: "FAQ (вопрос/ответ)" },
  { id: "menu", label: "Меню / Навигация" },
  { id: "contact", label: "Контакты" },
  { id: "cta", label: "CTA / Призыв" },
  { id: "text", label: "Текстовый блок" },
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

function getSubItemBtnLabel(type: BlockType): string {
  switch (type) {
    case "faq":
      return "+ Добавить вопрос FAQ";
    case "categories":
      return "+ Добавить категорию / ссылку";
    case "gallery":
      return "+ Добавить фото / видео";
    case "reviews":
      return "+ Добавить отзыв";
    case "hero":
      return "+ Добавить слайд";
    case "menu":
      return "+ Добавить пункт меню";
    default:
      return "+ Добавить элемент";
  }
}

export default function PageBuilder({
  initialPage = "home",
}: {
  initialPage?: PageKey;
}) {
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

  // Optional GitHub save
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
    } catch {}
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

  // --- Subcategories CRUD ---
  function addSubCategory(e: React.FormEvent) {
    e.preventDefault();
    const label = newSubName.trim();
    if (!label) return;
    const id = makeSlug(label) || `sub-${Date.now()}`;
    if (visibleSubCats.some((s) => s.id === id)) {
      notify("Подкатегория с таким ID уже существует");
      return;
    }
    const nextSubs = [
      ...visibleSubCats,
      { id, label, href: newSubHref.trim() || `/${activePage}/${id}`, isHidden: false },
    ];
    updateSection({ subcategories: nextSubs }, `Подкатегория «${label}» добавлена`);
    setNewSubName("");
    setNewSubHref("");
    setShowAddSub(false);
    setActiveSubCat(id);
  }

  function toggleSubCategoryHidden(subId: string) {
    const nextSubs = visibleSubCats.map((s) =>
      s.id === subId ? { ...s, isHidden: !s.isHidden } : s
    );
    updateSection({ subcategories: nextSubs }, "Видимость подкатегории обновлена");
  }

  function deleteSubCategory(subId: string, label: string) {
    if (!confirm(`Удалить подкатегорию «${label}»? Её блоки переместятся в первую оставшуюся подкатегорию.`)) {
      return;
    }
    const nextSubs = visibleSubCats.filter((s) => s.id !== subId);
    const fallbackSub = nextSubs[0]?.id || "general";
    const nextBlocks = allBlocks.map((b) =>
      b.subcategory === subId ? { ...b, subcategory: fallbackSub } : b
    );
    updateSection(
      { subcategories: nextSubs, blocks: nextBlocks },
      `Подкатегория «${label}» удалена`
    );
    if (activeSubCat === subId) setActiveSubCat("all");
  }

  // --- Blocks CRUD ---
  function addBlock() {
    const targetSub =
      activeSubCat !== "all"
        ? activeSubCat
        : visibleSubCats[0]?.id || "general";
    const id = `${activePage}-${Date.now()}`;
    const defaultItems: BlockSubItem[] =
      newBlockType === "faq"
        ? [{ id: `q-${Date.now()}`, label: "Новый вопрос?", subtitle: "FAQ", content: "Введите ответ здесь.", href: "", isHidden: false }]
        : newBlockType === "categories"
        ? [{ id: `c-${Date.now()}`, label: "Новая категория", subtitle: "CAT", content: "Описание категории.", href: `/${activePage}`, mediaUrl: "", isHidden: false }]
        : newBlockType === "menu"
        ? [{ id: `m-${Date.now()}`, label: "Новый пункт", subtitle: "LINK", content: "", href: "/", isHidden: false }]
        : newBlockType === "reviews"
        ? [{ id: `r-${Date.now()}`, label: "ИМЯ КЛИЕНТА", subtitle: "5.0 ★ GOOGLE REVIEW", content: "Текст отзыва...", href: "", isHidden: false }]
        : [];

    const newBlock: BuilderBlock = {
      id,
      subcategory: targetSub,
      type: newBlockType,
      label: `Новый блок (${newBlockType.toUpperCase()})`,
      badge: "",
      title: newBlockType === "faq" ? "FAQ" : "НОВЫЙ ЗАГОЛОВОК",
      content: "<p>Введите текст блока...</p>",
      imageUrl: "",
      buttonText: "",
      buttonLink: "",
      isHidden: false,
      items: defaultItems,
    };
    updateSection({ blocks: [...allBlocks, newBlock] }, "Блок добавлен");
    setSelectedId(id);
  }

  function updateBlock(id: string, patch: Partial<BuilderBlock>, msg?: string) {
    const nextBlocks = allBlocks.map((b) => (b.id === id ? { ...b, ...patch } : b));
    updateSection({ blocks: nextBlocks }, msg);
  }

  function deleteBlock(id: string) {
    if (!confirm("Удалить этот блок вместе со всеми его элементами?")) return;
    const nextBlocks = allBlocks.filter((b) => b.id !== id);
    updateSection({ blocks: nextBlocks }, "Блок удалён");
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
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateBlock(
          blockId,
          { imageUrl: reader.result },
          file.type.startsWith("video/") ? "Видео загружено" : "Изображение загружено"
        );
      }
    };
    reader.readAsDataURL(file);
  }

  // --- Sub-items CRUD ---
  function addSubItem(block: BuilderBlock) {
    const items = block.items || [];
    const newItem: BlockSubItem = {
      id: `item-${Date.now()}`,
      label:
        block.type === "faq"
          ? "Новый вопрос?"
          : block.type === "categories"
          ? "НОВАЯ КАТЕГОРИЯ"
          : block.type === "menu"
          ? "НОВЫЙ ПУНКТ"
          : block.type === "reviews"
          ? "ИМЯ КЛИЕНТА"
          : "Новый элемент",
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
          ? "Введите ответ на вопрос."
          : block.type === "reviews"
          ? "Текст отзыва."
          : "",
      href: block.type === "categories" || block.type === "menu" ? "/" : "",
      mediaUrl: "",
      isHidden: false,
    };
    updateBlock(block.id, { items: [...items, newItem] }, "Элемент добавлен");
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
    if (!confirm("Удалить этот элемент?")) return;
    const nextItems = (block.items || []).filter((it) => it.id !== itemId);
    updateBlock(block.id, { items: nextItems }, "Элемент удалён");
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
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateSubItem(block, itemId, { mediaUrl: reader.result });
        notify(file.type.startsWith("video/") ? "Видео элемента обновлено" : "Фото элемента обновлено");
      }
    };
    reader.readAsDataURL(file);
  }

  // --- Export / Import / Reset / GitHub ---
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
    notify("siteBuilder.json скачан");
  }

  function handleImportJson(file: File | null) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as SiteBuilderData;
        if (!parsed.home || !parsed.services) {
          notify("Неверный формат JSON");
          return;
        }
        persist(parsed, "JSON успешно импортирован");
        setSelectedId(null);
      } catch {
        notify("Ошибка чтения JSON файла");
      }
    };
    reader.readAsText(file);
  }

  function handleReset() {
    if (!confirm("Сбросить все правки в конструкторе к базовому siteBuilder.json из репозитория?")) {
      return;
    }
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
    setData(initialData as unknown as SiteBuilderData);
    setActiveSubCat("all");
    setSelectedId(null);
    notify("Конструктор сброшен к базовым блокам");
  }

  async function saveToGitHub() {
    const token = ghToken.trim();
    if (!token) {
      notify("Укажите GitHub Token");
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
      notify("Сохранено в GitHub! Сайт пересоберётся за ~1 мин.");
    } catch (err) {
      notify(`Ошибка GitHub: ${err instanceof Error ? err.message : "не удалось сохранить"}`);
    } finally {
      setSavingGh(false);
    }
  }

  function getSubLabel(subId: string): string {
    return visibleSubCats.find((s) => s.id === subId)?.label || subId;
  }

  return (
    <div className="space-y-4 font-mono">
      {/* Главные вкладки категорий */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-carbon pb-3">
        <div className="flex flex-wrap gap-1.5">
          {PAGE_TABS.map((t) => {
            const count = data[t.id].blocks.length;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setActivePage(t.id);
                  setActiveSubCat("all");
                  setSelectedId(null);
                }}
                className={`px-3 py-2 text-[11px] font-bold uppercase border border-carbon cursor-pointer transition-colors ${
                  activePage === t.id
                    ? "bg-acid text-carbon shadow-[3px_3px_0px_#141414]"
                    : "bg-white hover:bg-acid/40"
                }`}
              >
                {t.label} <span className="opacity-60">({count})</span>
              </button>
            );
          })}
        </div>

        {/* Действия с JSON / GitHub */}
        <div className="flex flex-wrap gap-1.5">
          <Link
            href="/builder-preview"
            target="_blank"
            className="inline-flex items-center gap-1 px-2.5 py-2 text-[11px] font-bold uppercase bg-acid border border-carbon hover:bg-carbon hover:text-acid"
          >
            ↗ Превью
          </Link>
          <button
            type="button"
            onClick={() => setShowGithub((v) => !v)}
            className="inline-flex items-center gap-1 px-2.5 py-2 text-[11px] font-bold uppercase bg-white border border-carbon hover:bg-acid cursor-pointer"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.04 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.58.23 2.75.11 3.04.74.81 1.19 1.84 1.19 3.1 0 4.43-2.7 5.41-5.27 5.69.41.36.78 1.06.78 2.14 0 1.55-.01 2.79-.01 3.17 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" /></svg> GitHub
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
            <Upload className="w-3.5 h-3.5" /> Импорт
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
            title="Сбросить к базовым блокам"
            className="inline-flex items-center gap-1 px-2.5 py-2 text-[11px] font-bold uppercase bg-white border border-carbon hover:bg-red-600 hover:text-white cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Панель GitHub */}
      {showGithub && (
        <div className="border-2 border-carbon bg-concrete/30 p-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-bold uppercase">GitHub Token ({GITHUB_REPO}):</span>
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
            {savingGh ? "Сохранение..." : "Сохранить в GitHub →"}
          </button>
        </div>
      )}

      {/* Подкатегории и фильтрация */}
      <div className="border border-carbon bg-concrete/25 p-3 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-bold uppercase opacity-70 mr-1">
              Подкатегории:
            </span>
            <button
              type="button"
              onClick={() => setActiveSubCat("all")}
              className={`px-2.5 py-1 text-[10px] font-bold uppercase border border-carbon cursor-pointer ${
                activeSubCat === "all" ? "bg-carbon text-acid" : "bg-white hover:bg-acid/40"
              }`}
            >
              Все ({allBlocks.length})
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
                    {sub.label} ({subCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleSubCategoryHidden(sub.id)}
                    title={sub.isHidden ? "Показать подкатегорию" : "Скрыть подкатегорию"}
                    className="px-1.5 py-1 border-l border-carbon/30 hover:bg-carbon hover:text-acid cursor-pointer"
                  >
                    {sub.isHidden ? <EyeOff className="w-3 h-3 text-red-600" /> : <Eye className="w-3 h-3" />}
                  </button>
                  {visibleSubCats.length > 1 && (
                    <button
                      type="button"
                      onClick={() => deleteSubCategory(sub.id, sub.label)}
                      title="Удалить подкатегорию"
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
              <FolderPlus className="w-3 h-3" /> Подкатегория
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1 text-[10px] font-bold uppercase cursor-pointer">
              <input
                type="checkbox"
                checked={showHidden}
                onChange={(e) => setShowHidden(e.target.checked)}
              />
              Скрытые ({totalHiddenBlocks})
            </label>

            <div className="inline-flex items-center gap-1">
              <select
                value={newBlockType}
                onChange={(e) => setNewBlockType(e.target.value as BlockType)}
                className="border border-carbon bg-white px-2 py-1.5 text-[10px] font-bold uppercase"
              >
                {BLOCK_TYPE_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={addBlock}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-[10px] font-bold uppercase bg-carbon text-acid border border-carbon cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Блок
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
              placeholder="Название подкатегории (напр. 06 Plasma Cutting)"
              className="flex-1 min-w-[200px] border border-carbon bg-white px-2.5 py-1.5"
            />
            <input
              value={newSubHref}
              onChange={(e) => setNewSubHref(e.target.value)}
              placeholder={`Ссылка (напр. /${activePage}/plasma-cutting)`}
              className="flex-1 min-w-[180px] border border-carbon bg-white px-2.5 py-1.5"
            />
            <button
              type="submit"
              className="px-4 py-1.5 bg-acid border border-carbon font-bold uppercase cursor-pointer"
            >
              Создать
            </button>
          </form>
        )}
      </div>

      {statusMsg && (
        <div className="bg-acid border border-carbon px-3 py-2 text-xs font-bold">
          {statusMsg}
        </div>
      )}

      {/* Конструктор (левая колонка) + Инспектор (правая колонка) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-4">
          {filteredBlocks.length === 0 ? (
            <div className="border-2 border-dashed border-carbon/40 bg-white p-10 text-center text-xs">
              В этой подкатегории пока нет блоков. Выберите тип блока сверху и нажмите «+ Блок».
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
                  {/* Шапка блока */}
                  <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-concrete/50 border-b border-carbon/20 text-[10px] uppercase">
                    <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                      <span className="font-bold">
                        {idx + 1}. {block.label}
                      </span>
                      <span className="px-1.5 py-0.5 bg-white border border-carbon/30">
                        {block.type}
                      </span>
                      <span className="px-1.5 py-0.5 bg-carbon text-acid">
                        {getSubLabel(block.subcategory)}
                      </span>
                      {block.isHidden && (
                        <span className="px-1.5 py-0.5 bg-red-600 text-white font-bold">
                          СКРЫТО
                        </span>
                      )}
                      {!block.isHidden && isSubHidden && (
                        <span className="px-1.5 py-0.5 bg-amber-500 text-carbon font-bold">
                          ПОДКАТ. СКРЫТА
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
                            block.isHidden ? "Блок показан" : "Блок скрыт"
                          )
                        }
                        title={block.isHidden ? "Показать блок" : "Скрыть блок"}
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
                        title="Вверх"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveBlock(block.id, 1)}
                        className="px-1.5 py-0.5 border border-carbon/40 bg-white hover:bg-acid cursor-pointer"
                        title="Вниз"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteBlock(block.id)}
                        className="px-1.5 py-0.5 border border-red-600 text-red-600 bg-white hover:bg-red-600 hover:text-white cursor-pointer"
                        title="Удалить"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Превью блока */}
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

                    {/* Превью вложенных элементов (FAQ / Категории / Слайды / Отзывы / Галерея / Меню) */}
                    {items.length > 0 && (
                      <div className="border-t border-carbon/15 pt-3">
                        <div className="text-[10px] font-bold uppercase opacity-60 mb-2">
                          Элементы блока ({items.length})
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
                                      СКРЫТО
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

        {/* Инспектор редактирования выбранного блока и подэлементов */}
        <div className="lg:col-span-5 border-2 border-carbon bg-white p-4 shadow-[5px_5px_0px_#141414] lg:sticky lg:top-20 max-h-[85vh] overflow-y-auto">
          {!selectedBlock ? (
            <div className="text-xs text-carbon/70 py-8 text-center">
              Кликните на любой блок слева, чтобы редактировать его текст, ссылки, фото/видео, подкатегорию, видимость и все вложенные элементы (FAQ, категории, слайды, отзывы, фото).
            </div>
          ) : (
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between gap-2 border-b border-carbon pb-2">
                <span className="font-bold uppercase bg-acid px-2 py-0.5 border border-carbon">
                  Редактор блока
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updateBlock(
                      selectedBlock.id,
                      { isHidden: !selectedBlock.isHidden },
                      selectedBlock.isHidden ? "Блок показан" : "Блок скрыт"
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
                      <EyeOff className="w-3 h-3" /> Скрыт
                    </>
                  ) : (
                    <>
                      <Eye className="w-3 h-3" /> Видим
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold uppercase mb-1 text-[10px]">
                    Подкатегория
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
                        {sub.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold uppercase mb-1 text-[10px]">
                    Тип блока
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
                    {BLOCK_TYPE_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold uppercase mb-1 text-[10px]">
                  Название блока (в админке)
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
                  Верхний бейдж / код
                </label>
                <input
                  value={selectedBlock.badge || ""}
                  onChange={(e) =>
                    updateBlock(selectedBlock.id, { badge: e.target.value })
                  }
                  placeholder="Напр. SRV-01 или FAQ"
                  className="w-full border border-carbon p-2 bg-concrete/20"
                />
              </div>

              <div>
                <label className="block font-bold uppercase mb-1 text-[10px]">
                  Заголовок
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
                  Текст (простой редактор)
                </label>
                <SimpleRichEditor
                  key={selectedBlock.id}
                  value={selectedBlock.content}
                  onChange={(html) =>
                    updateBlock(selectedBlock.id, { content: html })
                  }
                />
              </div>

              <div>
                <label className="block font-bold uppercase mb-1 text-[10px]">
                  Фото или Видео (URL / .mp4 / файл)
                </label>
                <input
                  value={selectedBlock.imageUrl}
                  onChange={(e) =>
                    updateBlock(selectedBlock.id, { imageUrl: e.target.value })
                  }
                  placeholder="/tmw/videos/011_welding.mp4 или /tmw/images/..."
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
                      Очистить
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
                    Текст кнопки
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
                    Ссылка кнопки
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

              {/* Редактор всех вложенных элементов блока */}
              <div className="border-t-2 border-carbon pt-3 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold uppercase text-[11px]">
                    Элементы / подпункты ({(selectedBlock.items || []).length})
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
                    Нет вложенных элементов. Нажмите кнопку выше, чтобы добавить вопрос FAQ, ссылку категории, фото или отзыв.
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
                          #{i + 1} {it.label || "Элемент"}
                          {it.isHidden ? " (СКРЫТО)" : ""}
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
                            title={it.isHidden ? "Показать" : "Скрыть"}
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
                            title="Вверх"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveSubItem(selectedBlock, i, 1)}
                            className="p-1 border border-carbon/40 bg-white hover:bg-acid cursor-pointer"
                            title="Вниз"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteSubItem(selectedBlock, it.id)}
                            className="p-1 border border-red-600 text-red-600 bg-white hover:bg-red-600 hover:text-white cursor-pointer"
                            title="Удалить"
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
                            ? "Вопрос FAQ"
                            : "Название / Заголовок"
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
                          placeholder="Подзаголовок / Код / Роль"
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
                          placeholder="Ссылка (/services/...)"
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
                            ? "Ответ на вопрос"
                            : "Описание / Текст / Спецификация"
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
                          placeholder="URL фото/видео (необязательно)"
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
