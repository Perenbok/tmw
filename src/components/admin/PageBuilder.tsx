"use client";

import { useEffect, useState } from "react";
import initialData from "@/data/siteBuilder.json";
import { SimpleRichEditor } from "./SimpleRichEditor";

export type PageKey = "home" | "services" | "our-work" | "reviews" | "contact";

export type BuilderBlock = {
  id: string;
  type: "hero" | "text" | "service" | "gallery" | "review" | "contact";
  label: string;
  title: string;
  content: string;
  imageUrl: string;
  buttonText: string;
  buttonLink: string;
};

const PAGE_TABS: { id: PageKey; label: string }[] = [
  { id: "home", label: "HOME" },
  { id: "services", label: "SERVICES" },
  { id: "our-work", label: "OUR WORK" },
  { id: "reviews", label: "REVIEWS" },
  { id: "contact", label: "CONTACT" },
];

const SITE_VIDEOS = [
  { label: "011 Welding", url: "/tmw/videos/011_welding.mp4" },
  { label: "02 Steel", url: "/tmw/videos/02_steel.mp4" },
  { label: "03 Cut", url: "/tmw/videos/03_cut.mp4" },
];

function isVideoUrl(url?: string): boolean {
  if (!url) return false;
  return /\.(mp4|webm|mov|m4v|ogg)(\?.*)?$/i.test(url.trim()) || url.startsWith("data:video/");
}

export default function PageBuilder({
  initialPage = "home",
}: {
  initialPage?: PageKey;
}) {
  const [activePage, setActivePage] = useState<PageKey>(initialPage);
  const [pages, setPages] = useState<Record<PageKey, BuilderBlock[]>>(
    initialData as Record<PageKey, BuilderBlock[]>
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    setActivePage(initialPage);
    setSelectedId(null);
  }, [initialPage]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("tmw_page_builder_v1");
      if (saved) setPages(JSON.parse(saved));
    } catch {}
  }, []);

  const blocks = pages[activePage] || [];
  const selectedBlock = blocks.find((b) => b.id === selectedId) || null;

  function persist(next: Record<PageKey, BuilderBlock[]>, msg = "") {
    setPages(next);
    try {
      localStorage.setItem("tmw_page_builder_v1", JSON.stringify(next));
    } catch {}
    if (msg) {
      setStatusMsg(msg);
      setTimeout(() => setStatusMsg(""), 2500);
    }
  }

  function updateBlock(id: string, patch: Partial<BuilderBlock>) {
    const next = {
      ...pages,
      [activePage]: blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    };
    persist(next);
  }

  function addBlock() {
    const newBlock: BuilderBlock = {
      id: `${activePage}-${Date.now()}`,
      type:
        activePage === "services"
          ? "service"
          : activePage === "reviews"
          ? "review"
          : "text",
      label: "Новый блок",
      title: "НОВЫЙ ЗАГОЛОВОК",
      content: "<p>Введите текст блока...</p>",
      imageUrl: "",
      buttonText: "",
      buttonLink: "",
    };
    const next = { ...pages, [activePage]: [...blocks, newBlock] };
    persist(next, "Блок добавлен");
    setSelectedId(newBlock.id);
  }

  function deleteBlock(id: string) {
    if (!confirm("Удалить этот блок?")) return;
    const next = { ...pages, [activePage]: blocks.filter((b) => b.id !== id) };
    persist(next, "Блок удалён");
    if (selectedId === id) setSelectedId(null);
  }

  function moveBlock(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= blocks.length) return;
    const copy = [...blocks];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    persist({ ...pages, [activePage]: copy });
  }

  function handleMediaUpload(file: File | null, blockId: string) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateBlock(blockId, { imageUrl: reader.result });
        setStatusMsg(file.type.startsWith("video/") ? "Видео обновлено" : "Изображение обновлено");
      }
    };
    reader.readAsDataURL(file);
  }

  function downloadJson() {
    const blob = new Blob([JSON.stringify(pages, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "siteBuilder.json";
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg("siteBuilder.json скачан");
  }

  return (
    <div className="space-y-4 font-mono">
      {/* Вкладки по категориям сайта */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-carbon pb-3">
        <div className="flex flex-wrap gap-2">
          {PAGE_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setActivePage(t.id);
                setSelectedId(null);
              }}
              className={`px-4 py-2 text-xs font-bold uppercase border border-carbon cursor-pointer transition-colors ${
                activePage === t.id
                  ? "bg-acid text-carbon shadow-[3px_3px_0px_#141414]"
                  : "bg-white hover:bg-acid/40"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={addBlock}
            className="px-3 py-2 text-xs font-bold uppercase bg-carbon text-acid border border-carbon cursor-pointer"
          >
            + Добавить блок
          </button>
          <button
            type="button"
            onClick={downloadJson}
            className="px-3 py-2 text-xs font-bold uppercase bg-white border border-carbon hover:bg-acid cursor-pointer"
          >
            Скачать JSON
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="bg-acid border border-carbon px-3 py-2 text-xs font-bold">
          {statusMsg}
        </div>
      )}

      {/* Конструктор */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-4">
          {blocks.length === 0 ? (
            <div className="border-2 border-dashed border-carbon/40 bg-white p-10 text-center text-xs">
              На странице «{activePage.toUpperCase()}» пока нет блоков. Нажмите «+ Добавить блок».
            </div>
          ) : (
            blocks.map((block, idx) => {
              const isSelected = selectedId === block.id;
              return (
                <div
                  key={block.id}
                  onClick={() => setSelectedId(block.id)}
                  className={`border-2 bg-white transition-all cursor-pointer ${
                    isSelected
                      ? "border-carbon shadow-[5px_5px_0px_#FF6A00]"
                      : "border-carbon/30 hover:border-carbon"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 px-3 py-2 bg-concrete/50 border-b border-carbon/20 text-[10px] uppercase">
                    <span className="font-bold">
                      {idx + 1}. {block.label} ({block.type})
                    </span>
                    <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => moveBlock(idx, -1)}
                        className="px-1.5 py-0.5 border border-carbon/40 bg-white hover:bg-acid cursor-pointer"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        onClick={() => moveBlock(idx, 1)}
                        className="px-1.5 py-0.5 border border-carbon/40 bg-white hover:bg-acid cursor-pointer"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteBlock(block.id)}
                        className="px-1.5 py-0.5 border border-red-600 text-red-600 bg-white hover:bg-red-600 hover:text-white cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                  </div>

                  <div
                    className={`p-5 ${
                      block.imageUrl ? "grid grid-cols-1 sm:grid-cols-2 gap-4 items-center" : ""
                    }`}
                  >
                    <div className="space-y-3">
                      <h3 className="font-display text-2xl sm:text-3xl uppercase leading-none">
                        {block.title}
                      </h3>
                      <div
                        className="text-xs font-sans text-carbon/80 leading-relaxed [&_ul]:list-disc [&_ul]:pl-4 [&_a]:underline"
                        dangerouslySetInnerHTML={{ __html: block.content }}
                      />
                      {block.buttonText && (
                        <span className="inline-block bg-acid border border-carbon px-4 py-2 text-[11px] font-bold uppercase">
                          {block.buttonText}
                        </span>
                      )}
                    </div>
                    {block.imageUrl && (
                      <div className="h-44 bg-carbon border border-carbon overflow-hidden">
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
                </div>
              );
            })
          )}
        </div>

        {/* Редактор выбранного блока */}
        <div className="lg:col-span-5 border-2 border-carbon bg-white p-5 shadow-[5px_5px_0px_#141414] lg:sticky lg:top-20">
          {!selectedBlock ? (
            <div className="text-xs text-carbon/70 py-6 text-center">
              Кликните на любой блок слева, чтобы отредактировать текст, фото/видео или кнопку.
            </div>
          ) : (
            <div className="space-y-3 text-xs">
              <div className="font-bold uppercase bg-acid inline-block px-2 py-0.5 border border-carbon">
                Редактор блока
              </div>

              <div>
                <label className="block font-bold uppercase mb-1">Название блока</label>
                <input
                  value={selectedBlock.label}
                  onChange={(e) => updateBlock(selectedBlock.id, { label: e.target.value })}
                  className="w-full border border-carbon p-2 bg-concrete/20"
                />
              </div>

              <div>
                <label className="block font-bold uppercase mb-1">Заголовок</label>
                <input
                  value={selectedBlock.title}
                  onChange={(e) => updateBlock(selectedBlock.id, { title: e.target.value })}
                  className="w-full border border-carbon p-2 bg-concrete/20 font-bold"
                />
              </div>

              <div>
                <label className="block font-bold uppercase mb-1">Текст (простой редактор)</label>
                <SimpleRichEditor
                  value={selectedBlock.content}
                  onChange={(html) => updateBlock(selectedBlock.id, { content: html })}
                />
              </div>

              <div>
                <label className="block font-bold uppercase mb-1">
                  Фото или Видео (URL / .mp4 / файл)
                </label>
                <input
                  value={selectedBlock.imageUrl}
                  onChange={(e) => updateBlock(selectedBlock.id, { imageUrl: e.target.value })}
                  placeholder="/tmw/videos/011_welding.mp4 или /tmw/images/..."
                  className="w-full border border-carbon p-2 bg-concrete/20 mb-2"
                />
                <div className="flex flex-wrap gap-1 mb-2">
                  {SITE_VIDEOS.map((v) => (
                    <button
                      key={v.url}
                      type="button"
                      onClick={() => updateBlock(selectedBlock.id, { imageUrl: v.url })}
                      className="px-2 py-1 text-[10px] border border-carbon bg-concrete/30 hover:bg-acid cursor-pointer"
                    >
                      ▶ {v.label}
                    </button>
                  ))}
                </div>
                <input
                  type="file"
                  accept="image/*,video/*"
                  onChange={(e) =>
                    handleMediaUpload(e.target.files?.[0] || null, selectedBlock.id)
                  }
                  className="w-full border border-carbon p-1.5 bg-concrete/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold uppercase mb-1">Текст кнопки</label>
                  <input
                    value={selectedBlock.buttonText}
                    onChange={(e) =>
                      updateBlock(selectedBlock.id, { buttonText: e.target.value })
                    }
                    placeholder="GET A QUOTE →"
                    className="w-full border border-carbon p-2 bg-concrete/20"
                  />
                </div>
                <div>
                  <label className="block font-bold uppercase mb-1">Ссылка кнопки</label>
                  <input
                    value={selectedBlock.buttonLink}
                    onChange={(e) =>
                      updateBlock(selectedBlock.id, { buttonLink: e.target.value })
                    }
                    placeholder="/contact"
                    className="w-full border border-carbon p-2 bg-concrete/20"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
