"use client";

import { useEffect, useState } from "react";
import initialContent from "@/data/siteContent.json";
import { normalizeGoogleDriveUrl } from "@/lib/googleDrive";

const GITHUB_OWNER = "Perenbok";
const GITHUB_REPO = "tmw";
const CONTENT_PATH = "src/data/siteContent.json";

type SectionTab = "brand" | "menu" | "hero" | "services" | "reviews";

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      resolve(result.includes(",") ? result.split(",")[1] : result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function isVideoMediaUrl(url?: string): boolean {
  if (!url) return false;
  return /\.(mp4|webm|mov|m4v|ogg)(\?.*)?$/i.test(url.trim());
}

export default function AdminSiteContentManager({ lang = "ru", initialTab = "menu" }: { lang?: "ru" | "en"; initialTab?: "menu" | "brand" | "hero" | "services" | "reviews" }) {
  const [data, setData] = useState<any>(initialContent);
  const [section, setSection] = useState<"menu" | "brand" | "hero" | "services" | "reviews">(initialTab);
  useEffect(() => { setSection(initialTab); }, [initialTab]);
  const [ghToken, setGhToken] = useState("");
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);

  const uploadImage = async (file: File): Promise<string> => {
    const cleanName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const repoPath = `public/images/${cleanName}`;
    const publicSrc = `/tmw/images/${cleanName}`;

    if (!ghToken.trim()) return URL.createObjectURL(file);

    const content = await fileToBase64(file);
    const res = await fetch(
      `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${repoPath}`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${ghToken.trim()}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: `Upload site image ${cleanName}`,
          content,
        }),
      }
    );
    if (!res.ok) throw new Error(await res.text());
    return publicSrc;
  };


  useEffect(() => {
    const onGlobalSave = () => {
      handleSaveToGitHub();
    };
    window.addEventListener("tmw-admin-save", onGlobalSave);
    return () => window.removeEventListener("tmw-admin-save", onGlobalSave);
  });

  const handleSaveToGitHub = async () => {
    if (!ghToken.trim()) {
      setStatus("Введите GitHub Token (с правом repo) или нажмите «Скачать JSON».");
      return;
    }
    try {
      setSaving(true);
      setStatus("Сохранение siteContent.json в GitHub...");
      const getRes = await fetch(
        `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${CONTENT_PATH}`
      );
      const getJson = getRes.ok ? await getRes.json() : null;
      const sha = getJson?.sha;

      const content = btoa(unescape(encodeURIComponent(JSON.stringify(data, null, 2))));
      const putRes = await fetch(
        `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${CONTENT_PATH}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${ghToken.trim()}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            message: "Update full site content, menu, texts and images from Admin",
            content,
            sha,
          }),
        }
      );
      if (!putRes.ok) throw new Error(await putRes.text());
      setStatus("Готово! siteContent.json обновлён. GitHub Actions пересоберёт сайт.");
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Ошибка сохранения");
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "siteContent.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileUploadForField = async (
    file: File | undefined,
    onDone: (url: string) => void
  ) => {
    if (!file) return;
    try {
      setSaving(true);
      setStatus("Загрузка изображения...");
      const url = await uploadImage(file);
      onDone(url);
      setStatus(
        ghToken.trim()
          ? "Изображение загружено в GitHub! Нажмите «Сохранить в GitHub →»."
          : "Изображение добавлено в предпросмотр (для коммита введите GitHub Token)."
      );
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Ошибка загрузки");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 font-mono text-xs">
      {/* Панель сохранения */}
      <div className="border-2 border-carbon bg-white p-5 shadow-[4px_4px_0px_#141414] space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="flex-1">
            <label className="block font-bold uppercase mb-1">
              {lang === "en" ? "GitHub Token (for saving texts, menu, categories & photos)" : "GitHub Token (для сохранения текстов, меню, категорий и фото)"}
            </label>
            <input
              type="password"
              value={ghToken}
              onChange={(e) => setGhToken(e.target.value)}
              placeholder="ghp_..."
              className="w-full border border-carbon px-3 py-2.5 bg-concrete/40"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleDownloadJson}
              className="border border-carbon bg-concrete hover:bg-acid px-4 py-2.5 font-bold uppercase cursor-pointer"
            >
              {lang === "en" ? "Download JSON" : "Скачать JSON"}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleSaveToGitHub}
              className="border border-carbon bg-acid hover:bg-carbon hover:text-acid px-5 py-2.5 font-bold uppercase cursor-pointer disabled:opacity-50"
            >
              {saving ? (lang === "en" ? "Saving..." : "Сохранение...") : (lang === "en" ? "Save to GitHub →" : "Сохранить в GitHub →")}
            </button>
          </div>
        </div>
        {status && (
          <div className="p-2.5 bg-acid/40 border border-carbon font-bold">{status}</div>
        )}
      </div>

      {/* Вкладки разделов сайта */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ["menu", lang === "en" ? "Site Menu" : "Меню сайта"],
            ["brand", lang === "en" ? "Brand / Logo / Contacts" : "Бренд / Лого / Контакты"],
            ["hero", lang === "en" ? "Hero / Slides & Photos" : "Hero / Слайды и фото"],
            ["services", lang === "en" ? "Services / Categories" : "Услуги / Категории"],
            ["reviews", lang === "en" ? "Reviews" : "Отзывы"],
          ] as [SectionTab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSection(id)}
            className={`border border-carbon px-4 py-2.5 font-bold uppercase cursor-pointer ${
              section === id ? "bg-carbon text-acid" : "bg-white hover:bg-acid"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* 1. МЕНЮ САЙТА */}
      {section === "menu" && (
        <div className="border-2 border-carbon bg-white p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-carbon pb-3">
            <h3 className="font-display text-2xl uppercase">{lang === "en" ? "Site Menu (CRUD)" : "Меню сайта (CRUD)"}</h3>
            <button
              type="button"
              onClick={() =>
                setData({
                  ...data,
                  menu: [
                    ...data.menu,
                    { id: `nav-${Date.now()}`, label: "New Item", href: "/" },
                  ],
                })
              }
              className="bg-acid border border-carbon px-3 py-1.5 font-bold uppercase cursor-pointer"
            >
              {lang === "en" ? "+ Add Item" : "+ Добавить пункт"}
            </button>
          </div>
          {data.menu.map((item: any, idx: number) => (
            <div key={item.id} className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
              <input
                value={item.label}
                onChange={(e) => {
                  const next = [...data.menu];
                  next[idx] = { ...item, label: e.target.value };
                  setData({ ...data, menu: next });
                }}
                placeholder={lang === "en" ? "Title" : "Название"}
                className="md:col-span-5 border border-carbon px-3 py-2"
              />
              <input
                value={item.href}
                onChange={(e) => {
                  const next = [...data.menu];
                  next[idx] = { ...item, href: e.target.value };
                  setData({ ...data, menu: next });
                }}
                placeholder="/services"
                className="md:col-span-5 border border-carbon px-3 py-2"
              />
              <button
                type="button"
                onClick={() =>
                  setData({
                    ...data,
                    menu: data.menu.filter((m: any) => m.id !== item.id),
                  })
                }
                className="md:col-span-2 border border-carbon bg-white hover:bg-red-600 hover:text-white px-3 py-2 font-bold uppercase cursor-pointer"
              >
                {lang === "en" ? "Delete ✕" : "Удалить ✕"}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* 2. БРЕНД, ЛОГОТИП, ТЕКСТЫ И КОНТАКТЫ */}
      {section === "brand" && (
        <div className="border-2 border-carbon bg-white p-5 space-y-4">
          <h3 className="font-display text-2xl uppercase border-b border-carbon pb-3">
            {lang === "en" ? "Brand, Logo, Texts & Contacts" : "Бренд, логотип, тексты и контакты"}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(data.brand).map(([key, val]) => (
              <div key={key}>
                <label className="block font-bold uppercase mb-1">{key}</label>
                <input
                  value={String(val)}
                  onChange={(e) =>
                    setData({ ...data, brand: { ...data.brand, [key]: e.target.value } })
                  }
                  className="w-full border border-carbon px-3 py-2"
                />
                {key === "logo" && (
                  <div className="mt-2 flex items-center gap-3">
                    {isVideoMediaUrl(String(val)) ? (
    <video src={String(val)} autoPlay loop muted playsInline className="w-12 h-12 object-contain border border-carbon bg-concrete" />
  ) : (
    <img src={String(val)} alt="Logo" className="w-12 h-12 object-contain border border-carbon bg-concrete" />
  )}
                    <input
                      type="file"
                      accept="image/*,video/*"
                      onChange={(e) =>
                        handleFileUploadForField(e.target.files?.[0], (url) =>
                          setData({ ...data, brand: { ...data.brand, logo: url } })
                        )
                      }
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. HERO / СЛАЙДЫ */}
      {section === "hero" && (
        <div className="border-2 border-carbon bg-white p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-carbon pb-3">
            <h3 className="font-display text-2xl uppercase">{lang === "en" ? "Hero Slides & Photos" : "Слайды и фото Hero"}</h3>
            <button
              type="button"
              onClick={() =>
                setData({
                  ...data,
                  heroSlides: [
                    ...data.heroSlides,
                    {
                      id: `slide-${Date.now()}`,
                      num: String(data.heroSlides.length + 1).padStart(2, "0"),
                      coords: "27.9506° N, 82.4572° W",
                      loc: "TAMPA, FL",
                      lines: ["WELD.", "BUILD.", "DELIVER."],
                      subcopy: "NEW SLIDE DESCRIPTION",
                      image: "/tmw/images/01_Welder_working_on_steel.jpg",
                      video: "",
                      phase: "NEW PHASE",
                    },
                  ],
                })
              }
              className="bg-acid border border-carbon px-3 py-1.5 font-bold uppercase cursor-pointer"
            >
              {lang === "en" ? "+ Add Slide" : "+ Добавить слайд"}
            </button>
          </div>
          {data.heroSlides.map((slide: any, idx: number) => (
            <div key={slide.id} className="border border-carbon p-4 space-y-3 bg-concrete/20">
              <div className="flex items-center justify-between">
                <span className="font-bold bg-carbon text-acid px-2 py-0.5">
                  {lang === "en" ? "SLIDE" : "СЛАЙД"} {slide.num}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setData({
                      ...data,
                      heroSlides: data.heroSlides.filter((s: any) => s.id !== slide.id),
                    })
                  }
                  className="border border-carbon bg-white hover:bg-red-600 hover:text-white px-2.5 py-1 font-bold uppercase cursor-pointer"
                >
                  {lang === "en" ? "Delete ✕" : "Удалить ✕"}
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  value={slide.phase}
                  onChange={(e) => {
                    const next = [...data.heroSlides];
                    next[idx] = { ...slide, phase: e.target.value };
                    setData({ ...data, heroSlides: next });
                  }}
                  placeholder={lang === "en" ? "Phase / Heading" : "Фаза / Заголовок"}
                  className="border border-carbon px-3 py-2 bg-white"
                />
                <input
                  value={slide.loc}
                  onChange={(e) => {
                    const next = [...data.heroSlides];
                    next[idx] = { ...slide, loc: e.target.value };
                    setData({ ...data, heroSlides: next });
                  }}
                  placeholder={lang === "en" ? "Location" : "Локация"}
                  className="border border-carbon px-3 py-2 bg-white"
                />
                <input
                  value={slide.lines.join(" / ")}
                  onChange={(e) => {
                    const next = [...data.heroSlides];
                    next[idx] = {
                      ...slide,
                      lines: e.target.value.split("/").map((t) => t.trim()),
                    };
                    setData({ ...data, heroSlides: next });
                  }}
                  placeholder={lang === "en" ? "H1 lines separated by /" : "Строки H1 через /"}
                  className="md:col-span-2 border border-carbon px-3 py-2 bg-white"
                />
                <textarea
                  rows={2}
                  value={slide.subcopy}
                  onChange={(e) => {
                    const next = [...data.heroSlides];
                    next[idx] = { ...slide, subcopy: e.target.value };
                    setData({ ...data, heroSlides: next });
                  }}
                  className="md:col-span-2 border border-carbon px-3 py-2 bg-white"
                />
                <input
                  value={slide.image}
                  onChange={(e) => {
                    const next = [...data.heroSlides];
                    next[idx] = { ...slide, image: normalizeGoogleDriveUrl(e.target.value) };
                    setData({ ...data, heroSlides: next });
                  }}
                  placeholder="URL изображения/видео (.mp4) или ссылка Google Drive"
                  className="border border-carbon px-3 py-2 bg-white"
                />
                <input
                  type="file"
                  accept="image/*,video/*"
                  onChange={(e) =>
                    handleFileUploadForField(e.target.files?.[0], (url) => {
                      const next = [...data.heroSlides];
                      next[idx] = { ...slide, image: url };
                      setData({ ...data, heroSlides: next });
                    })
                  }
                />
                {slide.image && (
                  <div className="md:col-span-2 mt-2 border border-carbon bg-white p-3 space-y-3">
                    <div className="text-[10px] font-bold uppercase text-carbon/70">
                      {lang === "en" ? "Frame preview (as on site: object-cover + B&W contrast)" : "Предпросмотр кадра (как на сайте: object-cover + ч/б контраст)"}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                      {/* Десктоп */}
                      <div className="md:col-span-8 space-y-1">
                        <div className="text-[10px] font-bold uppercase">
                          {lang === "en" ? "Desktop (Hero right column)" : "Desktop (правая колонка Hero)"}
                        </div>
                        <div className="relative aspect-[16/10] w-full overflow-hidden border border-carbon bg-carbon">
                          <img
                            src={slide.image}
                            alt={`Desktop preview ${slide.num}`}
                            className="w-full h-full object-cover grayscale contrast-125 brightness-90"
                          />
                        </div>
                      </div>
                      {/* Мобильная версия */}
                      <div className="md:col-span-4 space-y-1">
                        <div className="text-[10px] font-bold uppercase">
                          {lang === "en" ? "Mobile (55dvh / portrait)" : "Mobile (55dvh / портрет)"}
                        </div>
                        <div className="relative aspect-[9/12] w-full max-w-[200px] overflow-hidden border border-carbon bg-carbon">
                          <img
                            src={slide.image}
                            alt={`Mobile preview ${slide.num}`}
                            className="w-full h-full object-cover grayscale contrast-125 brightness-90"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 4. УСЛУГИ / КАТЕГОРИИ */}
      {section === "services" && (
        <div className="border-2 border-carbon bg-white p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-carbon pb-3">
            <h3 className="font-display text-2xl uppercase">{lang === "en" ? "Services & Categories (CRUD)" : "Услуги и категории (CRUD)"}</h3>
            <button
              type="button"
              onClick={() =>
                setData({
                  ...data,
                  services: [
                    ...data.services,
                    {
                      id: `srv-${Date.now()}`,
                      code: `SRV-${String(data.services.length + 1).padStart(2, "0")}`,
                      slug: `service-${data.services.length + 1}`,
                      title: "NEW SERVICE",
                      subtitle: "TAMPA BAY, FL",
                      desc: "Service description...",
                      image: "/tmw/images/01_Welder_working_on_steel.jpg",
                    },
                  ],
                })
              }
              className="bg-acid border border-carbon px-3 py-1.5 font-bold uppercase cursor-pointer"
            >
              {lang === "en" ? "+ Add Service" : "+ Добавить услугу"}
            </button>
          </div>
          {data.services.map((srv: any, idx: number) => (
            <div key={srv.id} className="border border-carbon p-4 space-y-3 bg-concrete/20">
              <div className="flex items-center justify-between">
                <span className="font-bold bg-carbon text-acid px-2 py-0.5">{srv.code}</span>
                <button
                  type="button"
                  onClick={() =>
                    setData({
                      ...data,
                      services: data.services.filter((s: any) => s.id !== srv.id),
                    })
                  }
                  className="border border-carbon bg-white hover:bg-red-600 hover:text-white px-2.5 py-1 font-bold uppercase cursor-pointer"
                >
                  {lang === "en" ? "Delete ✕" : "Удалить ✕"}
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  value={srv.title}
                  onChange={(e) => {
                    const next = [...data.services];
                    next[idx] = { ...srv, title: e.target.value };
                    setData({ ...data, services: next });
                  }}
                  placeholder={lang === "en" ? "Service Title" : "Название услуги"}
                  className="border border-carbon px-3 py-2 bg-white"
                />
                <input
                  value={srv.subtitle}
                  onChange={(e) => {
                    const next = [...data.services];
                    next[idx] = { ...srv, subtitle: e.target.value };
                    setData({ ...data, services: next });
                  }}
                  placeholder={lang === "en" ? "Subtitle" : "Подзаголовок"}
                  className="border border-carbon px-3 py-2 bg-white"
                />
                <textarea
                  rows={2}
                  value={srv.desc}
                  onChange={(e) => {
                    const next = [...data.services];
                    next[idx] = { ...srv, desc: e.target.value };
                    setData({ ...data, services: next });
                  }}
                  className="md:col-span-2 border border-carbon px-3 py-2 bg-white"
                />
                <input
                  value={srv.image}
                  onChange={(e) => {
                    const next = [...data.services];
                    next[idx] = { ...srv, image: normalizeGoogleDriveUrl(e.target.value) };
                    setData({ ...data, services: next });
                  }}
                  placeholder="URL фото/видео (.mp4) или ссылка Google Drive"
                  className="border border-carbon px-3 py-2 bg-white"
                />
                <input
                  type="file"
                  accept="image/*,video/*"
                  onChange={(e) =>
                    handleFileUploadForField(e.target.files?.[0], (url) => {
                      const next = [...data.services];
                      next[idx] = { ...srv, image: url };
                      setData({ ...data, services: next });
                    })
                  }
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 5. ОТЗЫВЫ */}
      {section === "reviews" && (
        <div className="border-2 border-carbon bg-white p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-carbon pb-3">
            <h3 className="font-display text-2xl uppercase">{lang === "en" ? "Reviews (CRUD)" : "Отзывы (CRUD)"}</h3>
            <button
              type="button"
              onClick={() =>
                setData({
                  ...data,
                  reviews: [
                    ...data.reviews,
                    {
                      id: `rev-${Date.now()}`,
                      author: "New Client",
                      role: "Tampa, FL",
                      rating: "5",
                      text: "Great welding work!",
                    },
                  ],
                })
              }
              className="bg-acid border border-carbon px-3 py-1.5 font-bold uppercase cursor-pointer"
            >
              {lang === "en" ? "+ Add Review" : "+ Добавить отзыв"}
            </button>
          </div>
          {data.reviews.map((rev: any, idx: number) => (
            <div key={rev.id} className="border border-carbon p-4 space-y-2 bg-concrete/20">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <input
                  value={rev.author}
                  onChange={(e) => {
                    const next = [...data.reviews];
                    next[idx] = { ...rev, author: e.target.value };
                    setData({ ...data, reviews: next });
                  }}
                  className="border border-carbon px-3 py-2 bg-white"
                />
                <input
                  value={rev.role}
                  onChange={(e) => {
                    const next = [...data.reviews];
                    next[idx] = { ...rev, role: e.target.value };
                    setData({ ...data, reviews: next });
                  }}
                  className="border border-carbon px-3 py-2 bg-white"
                />
                <button
                  type="button"
                  onClick={() =>
                    setData({
                      ...data,
                      reviews: data.reviews.filter((r: any) => r.id !== rev.id),
                    })
                  }
                  className="border border-carbon bg-white hover:bg-red-600 hover:text-white px-3 py-2 font-bold uppercase cursor-pointer"
                >
                  {lang === "en" ? "Delete ✕" : "Удалить ✕"}
                </button>
              </div>
              <textarea
                rows={2}
                value={rev.text}
                onChange={(e) => {
                  const next = [...data.reviews];
                  next[idx] = { ...rev, text: e.target.value };
                  setData({ ...data, reviews: next });
                }}
                className="w-full border border-carbon px-3 py-2 bg-white"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
