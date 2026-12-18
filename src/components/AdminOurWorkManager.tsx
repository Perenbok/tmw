"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { WorkCategory, WorkPhoto } from "@/data/workCategories";
import initialCategories from "@/data/workCategories.json";
import { normalizeGoogleDriveUrl } from "@/lib/googleDrive";

const GITHUB_OWNER = "Perenbok";
const GITHUB_REPO = "tmw";
const DATA_PATH = "src/data/workCategories.json";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      const base64 = result.includes(",") ? result.split(",")[1] : result;
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function AdminOurWorkManager({ lang = "ru" }: { lang?: "ru" | "en" }) {
  const [categories, setCategories] = useState<WorkCategory[]>(
    initialCategories as WorkCategory[]
  );
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [ghToken, setGhToken] = useState("");
  const [status, setStatus] = useState<string>("");
  const [saving, setSaving] = useState(false);

  // New category form
  const [newTitle, setNewTitle] = useState("");
  const [newSubtitle, setNewSubtitle] = useState("");
  const [newCover, setNewCover] = useState("/tmw/images/01_Welder_working_on_steel.jpg");

  // Edit category state
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editSubtitle, setEditSubtitle] = useState("");
  const [editCover, setEditCover] = useState("");
  const [editCoverFile, setEditCoverFile] = useState<File | null>(null);

  // New photo form
  const [photoTitle, setPhotoTitle] = useState("");
  const [photoLocation, setPhotoLocation] = useState("TAMPA, FL");
  const [photoSpec, setPhotoSpec] = useState("FIELD WELDING & FABRICATION");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoDriveUrl, setPhotoDriveUrl] = useState("");

  const selectedCategory = categories.find((c) => c.slug === selectedSlug) || null;

  const uploadImageToGitHub = async (file: File): Promise<string> => {
    const cleanName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const repoPath = `public/images/${cleanName}`;
    const publicSrc = `/tmw/images/${cleanName}`;

    if (!ghToken.trim()) {
      // Локальный режим предпросмотра без токена
      return URL.createObjectURL(file);
    }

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
          message: `Upload gallery image ${cleanName}`,
          content,
        }),
      }
    );

    if (!res.ok) {
      const err = await res.text();
      throw new Error(`Ошибка загрузки фото в GitHub: ${err}`);
    }
    return publicSrc;
  };

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newTitle.trim().toUpperCase();
    if (!title) return;
    const slug = slugify(title);
    if (categories.some((c) => c.slug === slug)) {
      setStatus("Категория с таким slug уже существует.");
      return;
    }
    const nextCode = String(categories.length + 1).padStart(2, "0");
    const newCat: WorkCategory = {
      code: nextCode,
      slug,
      href: `/our-work/${slug}`,
      title,
      subtitle: newSubtitle.trim().toUpperCase() || "CUSTOM WORK • TAMPA BAY, FL",
      coverImage: newCover.trim() || "/tmw/images/01_Welder_working_on_steel.jpg",
      photos: [],
    };
    setCategories([...categories, newCat]);
    setNewTitle("");
    setNewSubtitle("");
    setSelectedSlug(slug);
    setStatus(`Категория "${title}" создана. Не забудьте сохранить изменения.`);
  };

  const handleAddPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCategory || (!photoFile && !photoDriveUrl.trim())) {
      setStatus("Выберите категорию и файл или вставьте ссылку Google Drive.");
      return;
    }
    try {
      setSaving(true);
      setStatus(photoDriveUrl.trim() ? "Подключение фото с Google Drive..." : "Загрузка изображения...");
      const src = photoDriveUrl.trim()
        ? normalizeGoogleDriveUrl(photoDriveUrl)
        : await uploadImageToGitHub(photoFile!);
      const prefix = selectedCategory.slug.slice(0, 2).toUpperCase();
      const newPhoto: WorkPhoto = {
        id: `${prefix}-${String(selectedCategory.photos.length + 1).padStart(2, "0")}`,
        src,
        title: photoTitle.trim().toUpperCase() || "PROJECT WORK",
        location: photoLocation.trim().toUpperCase() || "TAMPA, FL",
        spec: photoSpec.trim().toUpperCase() || "MOBILE WELDING",
      };

      setCategories((prev) =>
        prev.map((cat) =>
          cat.slug === selectedCategory.slug
            ? {
                ...cat,
                coverImage: cat.photos.length === 0 ? src : cat.coverImage,
                photos: [...cat.photos, newPhoto],
              }
            : cat
        )
      );
      setPhotoTitle("");
      setPhotoFile(null);
      setPhotoDriveUrl("");
      setStatus(
        ghToken.trim()
          ? "Фото загружено в GitHub! Нажмите «Сохранить JSON в GitHub», чтобы применить на сайте."
          : "Фото добавлено в предпросмотр. Чтобы загрузить в репозиторий, укажите GitHub Token."
      );
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Ошибка загрузки фото");
    } finally {
      setSaving(false);
    }
  };

  const startEditCategory = (cat: WorkCategory) => {
    setEditingSlug(cat.slug);
    setEditTitle(cat.title);
    setEditSubtitle(cat.subtitle);
    setEditCover(cat.coverImage);
    setEditCoverFile(null);
  };

  const handleSaveEditCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSlug) return;
    const title = editTitle.trim().toUpperCase();
    if (!title) return;

    try {
      setSaving(true);
      let finalCover = editCover.trim();
      if (editCoverFile) {
        setStatus("Загрузка новой обложки...");
        finalCover = await uploadImageToGitHub(editCoverFile);
      }

      setCategories((prev) =>
        prev.map((cat) =>
          cat.slug === editingSlug
            ? {
                ...cat,
                title,
                subtitle: editSubtitle.trim().toUpperCase() || cat.subtitle,
                coverImage: finalCover || cat.coverImage,
              }
            : cat
        )
      );
      setEditingSlug(null);
      setEditCoverFile(null);
      setStatus(`Категория "${title}" обновлена. Не забудьте нажать «Сохранить JSON в GitHub →».`);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Ошибка сохранения категории");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCategory = (catSlug: string, catTitle: string) => {
    if (!window.confirm(`Удалить категорию "${catTitle}" и все её фото?`)) return;
    setCategories((prev) =>
      prev
        .filter((cat) => cat.slug !== catSlug)
        .map((cat, idx) => ({ ...cat, code: String(idx + 1).padStart(2, "0") }))
    );
    if (selectedSlug === catSlug) setSelectedSlug(null);
    setStatus(`Категория "${catTitle}" удалена. Не забудьте нажать «Сохранить JSON в GitHub →».`);
  };

  const handleDeletePhoto = (catSlug: string, photoId: string) => {
    setCategories((prev) =>
      prev.map((cat) =>
        cat.slug === catSlug
          ? { ...cat, photos: cat.photos.filter((p) => p.id !== photoId) }
          : cat
      )
    );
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
      setStatus("Введите GitHub Personal Access Token (с правом repo) для сохранения.");
      return;
    }
    try {
      setSaving(true);
      setStatus("Сохранение workCategories.json в GitHub...");
      const getRes = await fetch(
        `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${DATA_PATH}`
      );
      const getJson = getRes.ok ? await getRes.json() : null;
      const sha = getJson?.sha;

      const jsonText = JSON.stringify(categories, null, 2);
      const content = btoa(unescape(encodeURIComponent(jsonText)));

      const putRes = await fetch(
        `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${DATA_PATH}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${ghToken.trim()}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            message: "Update Our Work categories and galleries from Admin",
            content,
            sha,
          }),
        }
      );

      if (!putRes.ok) {
        throw new Error(await putRes.text());
      }
      setStatus("Готово! workCategories.json обновлён. GitHub Actions пересоберёт сайт за ~1 мин.");
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Ошибка сохранения");
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(categories, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "workCategories.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8 font-mono">
      {/* Панель сохранения в GitHub */}
      <div className="border-2 border-carbon bg-white p-5 shadow-[4px_4px_0px_#141414]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="flex-1">
            <label className="block text-xs font-bold uppercase mb-1.5">
              {lang === "en" ? "GitHub Token (for direct upload & commit)" : "GitHub Token (для прямой загрузки фото и коммита)"}
            </label>
            <input
              type="password"
              value={ghToken}
              onChange={(e) => setGhToken(e.target.value)}
              placeholder={lang === "en" ? "ghp_... (optional for local preview)" : "ghp_... (необязательно для локального предпросмотра)"}
              className="w-full border border-carbon px-3 py-2.5 text-xs bg-concrete/40"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleDownloadJson}
              className="border border-carbon bg-concrete hover:bg-acid px-4 py-2.5 text-xs font-bold uppercase cursor-pointer"
            >
              {lang === "en" ? "Download JSON" : "Скачать JSON"}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleSaveToGitHub}
              className="border border-carbon bg-acid hover:bg-carbon hover:text-acid px-5 py-2.5 text-xs font-bold uppercase cursor-pointer disabled:opacity-50"
            >
              {saving ? (lang === "en" ? "Saving..." : "Сохранение...") : (lang === "en" ? "Save JSON to GitHub →" : "Сохранить JSON в GitHub →")}
            </button>
          </div>
        </div>
        {status && (
          <div className="mt-3 p-2.5 bg-acid/40 border border-carbon text-xs font-bold">
            {status}
          </div>
        )}
      </div>

      {/* Создание новой категории */}
      <form
        onSubmit={handleCreateCategory}
        className="border border-carbon bg-white p-5 shadow-[4px_4px_0px_#141414] space-y-4"
      >
        <h2 className="font-display text-2xl uppercase">
          + {lang === "en" ? "Create New Category" : "Создать новую категорию"} Our Work
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <input
            required
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder={lang === "en" ? "TITLE (E.G. ALUMINUM WELDING)" : "НАЗВАНИЕ (НАПР. ALUMINUM WELDING)"}
            className="border border-carbon px-3 py-2.5"
          />
          <input
            type="text"
            value={newSubtitle}
            onChange={(e) => setNewSubtitle(e.target.value)}
            placeholder={lang === "en" ? "SUBTITLE" : "ПОДЗАГОЛОВОК"}
            className="border border-carbon px-3 py-2.5"
          />
          <input
            type="text"
            value={newCover}
            onChange={(e) => setNewCover(e.target.value)}
            placeholder={lang === "en" ? "COVER (/tmw/images/...)" : "ОБЛОЖКА (/tmw/images/...)"}
            className="border border-carbon px-3 py-2.5"
          />
        </div>
        <button
          type="submit"
          className="bg-carbon text-acid hover:bg-acid hover:text-carbon border border-carbon px-5 py-2.5 text-xs font-bold uppercase cursor-pointer"
        >
          {lang === "en" ? "Create Category" : "Создать категорию"}
        </button>
      </form>

      {/* Список категорий */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => {
          const isSelected = cat.slug === selectedSlug;
          return (
            <div
              key={cat.slug}
              className={`border-2 p-4 flex flex-col justify-between bg-white ${
                isSelected ? "border-acid shadow-[4px_4px_0px_#141414]" : "border-carbon"
              }`}
            >
              <div>
                <div className="flex items-center justify-between text-[11px] mb-2">
                  <span className="bg-carbon text-acid px-2 py-0.5 font-bold">
                    {cat.code}
                  </span>
                  <span className="font-bold">{cat.photos.length} {lang === "en" ? "photos" : "фото"}</span>
                </div>
                <img
                  src={cat.coverImage}
                  alt={cat.title}
                  className="w-full h-36 object-cover border border-carbon mb-3 grayscale"
                />
                <div className="font-display text-2xl uppercase leading-none mb-1">
                  {cat.title}
                </div>
                <div className="text-[10px] text-carbon/70 uppercase mb-4">
                  {cat.subtitle}
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedSlug(cat.slug)}
                  className="flex-1 bg-acid hover:bg-carbon hover:text-acid border border-carbon px-3 py-2 text-xs font-bold uppercase cursor-pointer"
                >
                  {lang === "en" ? "Manage Gallery" : "Управление галереей"}
                </button>
                <Link
                  href={cat.href}
                  className="border border-carbon px-3 py-2 text-xs font-bold hover:bg-carbon hover:text-acid"
                >
                  ↗
                </Link>
                                              <button
                  type="button"
                  onClick={() => startEditCategory(cat)}
                  title="Редактировать категорию"
                  className="border border-carbon bg-white hover:bg-acid px-3 py-2 text-xs font-bold uppercase cursor-pointer"
                >
                  ✎
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteCategory(cat.slug, cat.title)}
                  title="Удалить категорию"
                  className="border border-carbon bg-white hover:bg-red-600 hover:text-white px-3 py-2 text-xs font-bold uppercase cursor-pointer"
                >
                  ✕
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Редактирование выбранной категории */}
      {editingSlug && (
        <form
          onSubmit={handleSaveEditCategory}
          className="border-2 border-carbon bg-acid/15 p-5 shadow-[4px_4px_0px_#141414] space-y-4 text-xs"
        >
          <div className="flex items-center justify-between border-b border-carbon pb-2">
            <h3 className="font-display text-2xl uppercase">
              ✎ Редактировать категорию
            </h3>
            <button
              type="button"
              onClick={() => setEditingSlug(null)}
              className="border border-carbon bg-white px-3 py-1 font-bold uppercase cursor-pointer hover:bg-carbon hover:text-acid"
            >
              Отмена ✕
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              required
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              placeholder="НАЗВАНИЕ КАТЕГОРИИ"
              className="border border-carbon bg-white px-3 py-2.5"
            />
            <input
              type="text"
              value={editSubtitle}
              onChange={(e) => setEditSubtitle(e.target.value)}
              placeholder={lang === "en" ? "SUBTITLE" : "ПОДЗАГОЛОВОК"}
              className="border border-carbon bg-white px-3 py-2.5"
            />
            <input
              type="text"
              value={editCover}
              onChange={(e) => setEditCover(e.target.value)}
              placeholder={lang === "en" ? "COVER (/tmw/images/...)" : "ОБЛОЖКА (/tmw/images/...)"}
              className="border border-carbon bg-white px-3 py-2.5"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex items-center gap-2 font-bold uppercase">
              <span>Или загрузить новую обложку:</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setEditCoverFile(e.target.files?.[0] || null)}
                className="text-xs font-normal"
              />
            </label>
            <button
              type="submit"
              disabled={saving}
              className="bg-carbon text-acid hover:bg-acid hover:text-carbon border border-carbon px-5 py-2.5 font-bold uppercase cursor-pointer disabled:opacity-50"
            >
              {saving ? "Сохранение..." : "Сохранить изменения категории"}
            </button>
          </div>
        </form>
      )}

      {/* Редактор выбранной галереи */}
      {selectedCategory && (
        <div className="border-2 border-carbon bg-white p-6 shadow-[6px_6px_0px_#141414] space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-carbon pb-4">
            <div>
              <div className="text-xs text-carbon/60 uppercase">
                {lang === "en" ? "CATEGORY GALLERY" : "ГАЛЕРЕЯ КАТЕГОРИИ"} • {selectedCategory.href}
              </div>
              <h3 className="font-display text-4xl uppercase">
                {selectedCategory.title}
              </h3>
            </div>
            <Link
              href={selectedCategory.href}
              className="border border-carbon bg-concrete hover:bg-acid px-4 py-2 text-xs font-bold uppercase"
            >
              {lang === "en" ? "OPEN ON SITE →" : "ОТКРЫТЬ НА САЙТЕ →"}
            </Link>
          </div>

          {/* Загрузка нового фото */}
          <form
            onSubmit={handleAddPhoto}
            className="border border-carbon bg-concrete/40 p-4 space-y-3 text-xs"
          >
            <div className="font-bold uppercase">{lang === "en" ? "+ Upload Photo to Gallery" : "+ Загрузить фото в галерею"}</div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                type="text"
                value={photoTitle}
                onChange={(e) => setPhotoTitle(e.target.value)}
                placeholder={lang === "en" ? "PROJECT TITLE" : "НАЗВАНИЕ ПРОЕКТА"}
                className="border border-carbon bg-white px-3 py-2"
              />
              <input
                type="text"
                value={photoLocation}
                onChange={(e) => setPhotoLocation(e.target.value)}
                placeholder={lang === "en" ? "LOCATION (TAMPA, FL)" : "ЛОКАЦИЯ (TAMPA, FL)"}
                className="border border-carbon bg-white px-3 py-2"
              />
              <input
                type="text"
                value={photoSpec}
                onChange={(e) => setPhotoSpec(e.target.value)}
                placeholder={lang === "en" ? "SPEC (STICK / MIG)" : "СПЕЦИФИКАЦИЯ (STICK / MIG)"}
                className="border border-carbon bg-white px-3 py-2"
              />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                className="text-xs"
              />
              <input
                type="url"
                value={photoDriveUrl}
                onChange={(e) => setPhotoDriveUrl(e.target.value)}
                placeholder={lang === "en" ? "OR GOOGLE DRIVE LINK (https://drive.google.com/file/d/...)" : "ИЛИ ССЫЛКА GOOGLE DRIVE (https://drive.google.com/file/d/...)"}
                className="flex-1 min-w-[260px] border border-carbon bg-white px-3 py-2 text-xs"
              />
              <button
                type="submit"
                disabled={saving}
                className="bg-carbon text-acid hover:bg-acid hover:text-carbon border border-carbon px-5 py-2 font-bold uppercase cursor-pointer disabled:opacity-50"
              >
                {saving ? "Загрузка..." : "Добавить фото в галерею"}
              </button>
            </div>
          </form>

          {/* Текущие фото */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {selectedCategory.photos.map((photo) => (
              <div
                key={photo.id}
                className="border border-carbon bg-concrete/20 p-3 flex flex-col justify-between"
              >
                <div>
                  <img
                    src={photo.src}
                    alt={photo.title}
                    className="w-full h-40 object-cover border border-carbon mb-2"
                  />
                  <div className="text-[11px] font-bold uppercase">{photo.id}</div>
                  <div className="text-xs font-bold uppercase mb-1">{photo.title}</div>
                  <div className="text-[10px] text-carbon/70 uppercase">
                    {photo.location} • {photo.spec}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeletePhoto(selectedCategory.slug, photo.id)}
                  className="mt-3 w-full border border-carbon bg-white hover:bg-carbon hover:text-acid py-1.5 text-[11px] font-bold uppercase cursor-pointer"
                >
                  {lang === "en" ? "DELETE PHOTO" : "УДАЛИТЬ ФОТО"}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
