"use client";

import { ADMIN_DICT, getGroupLabel, getNavLabel, type AdminLang } from "@/lib/admin-i18n";

import AdminUsersManager from "@/components/AdminUsersManager";

import AdminOurWorkManager from "@/components/AdminOurWorkManager";
import AdminSiteContentManager from "@/components/AdminSiteContentManager";


import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Menu,
  Search,
  LogOut,
  ExternalLink,
  Sun,
  Moon,
  Download,
  Copy,
  Trash2,
  GripVertical,
  Upload,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import {
  ADMIN_NAV_GROUPS,
  ALL_NAV_ITEMS,
  type AdminTab,
} from "@/components/admin/nav-config";
import { CommandPalette } from "@/components/admin/CommandPalette";

type Service = {
  id: string;
  slug: string;
  code: string | null;
  title: string;
  subtitle: string | null;
  description: string | null;
  welding_types: string | null;
  image_url: string | null;
  seo_title: string | null;
  seo_description: string | null;
  is_active: boolean;
  sort_order: number;
};

type Project = {
  id: string;
  project_code: string | null;
  title: string;
  category: string | null;
  location: string | null;
  spec: string | null;
  media_url: string;
  media_type: "image" | "video";
  featured: boolean;
  sort_order: number;
  created_at: string;
};

type Review = {
  id: string;
  author: string;
  company: string | null;
  text: string;
  rating: number;
  is_verified_google: boolean;
  is_visible: boolean;
  sort_order: number;
};

type Lead = {
  id: string;
  service: string | null;
  name: string;
  phone: string;
  city: string | null;
  details: string | null;
  is_emergency: boolean;
  estimate_amount: number | null;
  status: "new" | "estimate_sent" | "scheduled" | "completed" | "archived";
  created_at: string;
};

type SiteSettings = {
  id: string;
  company_name: string;
  phone: string;
  address: string;
  hours: string;
  service_areas: string;
  geo_lat: string;
  geo_lng: string;
  seo_title: string;
  seo_description: string;
  og_image_url: string | null;
  emergency_dispatch: boolean;
  hero_title: string;
  hero_subtitle: string;
  hero_bullets: string[];
};

const LEAD_STATUSES: { id: Lead["status"]; label: string }[] = [
  { id: "new", label: "New" },
  { id: "estimate_sent", label: "Estimate Sent" },
  { id: "scheduled", label: "Scheduled" },
  { id: "completed", label: "Completed" },
  { id: "archived", label: "Archived" },
];

function makeSlug(text: string) {
  return text.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

async function uploadToMedia(file: File, folder: string) {
  const ext = file.name.split(".").pop() || "jpg";
  const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from("media").upload(filePath, file, { upsert: false });
  if (error) throw error;
  return supabase.storage.from("media").getPublicUrl(filePath).data.publicUrl;
}

export default function AdminPage() {
  const [session, setSession] = useState<any>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  // Shell UI
  const [confirmSaveOpen, setConfirmSaveOpen] = useState(false);
  const [confirmSaveChecked, setConfirmSaveChecked] = useState(false);
  const [lang, setLang] = useState<AdminLang>("ru");
  const t = ADMIN_DICT[lang];
  useEffect(() => {
    const saved = localStorage.getItem("tmw_admin_lang");
    if (saved === "ru" || saved === "en") setLang(saved);
  }, []);
  const changeLang = (l: AdminLang) => {
    setLang(l);
    localStorage.setItem("tmw_admin_lang", l);
  };
  const [tab, setTab] = useState<AdminTab>("dashboard");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Data
  const [services, setServices] = useState<Service[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [mediaFiles, setMediaFiles] = useState<{ name: string; path: string; url: string }[]>([]);
  const [dragProjId, setDragProjId] = useState<string | null>(null);

  const [settings, setSettings] = useState<SiteSettings>({
    id: "main",
    company_name: "Tampa Mobile Welding LLC",
    phone: "(813) 755-7411",
    address: "9430 Lazy Lane, Tampa, FL 33614",
    hours: "Mon - Sat: 7:00 AM - 7:00 PM",
    service_areas: "Tampa, Brandon, Clearwater, St. Petersburg, Wesley Chapel, Riverview",
    geo_lat: "27.9506",
    geo_lng: "-82.4572",
    seo_title: "",
    seo_description: "",
    og_image_url: "",
    emergency_dispatch: true,
    hero_title: "WELD. FABRICATE. DELIVER.",
    hero_subtitle: "",
    hero_bullets: ["20+ Years Exp", "Upfront Pricing", "Self-Powered Rig", "Same-Day Emergency"],
  });

  // Filters
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterEmergency, setFilterEmergency] = useState(false);
  const [filterCity, setFilterCity] = useState("");

  // Service form
  const [editSrvId, setEditSrvId] = useState<string | null>(null);
  const [srvCode, setSrvCode] = useState("01");
  const [srvTitle, setSrvTitle] = useState("");
  const [srvSlug, setSrvSlug] = useState("");
  const [srvSubtitle, setSrvSubtitle] = useState("");
  const [srvWeldTypes, setSrvWeldTypes] = useState("MIG / TIG / STICK");
  const [srvDesc, setSrvDesc] = useState("");
  const [srvSeoTitle, setSrvSeoTitle] = useState("");
  const [srvSeoDesc, setSrvSeoDesc] = useState("");
  const [srvActive, setSrvActive] = useState(true);
  const [srvFile, setSrvFile] = useState<File | null>(null);

  // Project form
  const [projCode, setProjCode] = useState("PRJ-01");
  const [projTitle, setProjTitle] = useState("");
  const [projCategory, setProjCategory] = useState("Structural");
  const [projLocation, setProjLocation] = useState("Tampa, FL");
  const [projSpec, setProjSpec] = useState("");
  const [projFeatured, setProjFeatured] = useState(true);
  const [projFile, setProjFile] = useState<File | null>(null);
  const [uploadingProj, setUploadingProj] = useState(false);

  // Review form
  const [editRevId, setEditRevId] = useState<string | null>(null);
  const [revAuthor, setRevAuthor] = useState("");
  const [revCompany, setRevCompany] = useState("");
  const [revText, setRevText] = useState("");
  const [revRating, setRevRating] = useState(5);
  const [revGoogle, setRevGoogle] = useState(true);
  const [revVisible, setRevVisible] = useState(true);
  const [revOrder, setRevOrder] = useState(1);

  // Media upload
  const [ogFile, setOgFile] = useState<File | null>(null);
  const [mediaFile, setMediaFile] = useState<File | null>(null);

  const showToast = (text: string) => {
    setToast(text);
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setCheckingAuth(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_e, sess) => setSession(sess));
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session) loadAll();
  }, [session]);

  async function loadAll() {
    setLoading(true);
    const [srvRes, projRes, revRes, leadRes, setRes] = await Promise.all([
      supabase.from("services").select("*").order("sort_order", { ascending: true }),
      supabase.from("our-work").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: false }),
      supabase.from("reviews").select("*").order("sort_order", { ascending: true }),
      supabase.from("leads").select("*").order("created_at", { ascending: false }),
      supabase.from("site_settings").select("*").eq("id", "main").single(),
    ]);
    if (srvRes.data) setServices(srvRes.data as Service[]);
    if (projRes.data) setProjects(projRes.data as Project[]);
    if (revRes.data) setReviews(revRes.data as Review[]);
    if (leadRes.data) setLeads(leadRes.data as Lead[]);
    if (setRes.data) {
      const s = setRes.data as any;
      setSettings({
        ...s,
        hero_bullets: Array.isArray(s.hero_bullets) ? s.hero_bullets : ["20+ Years Exp", "Upfront Pricing", "Self-Powered Rig", "Same-Day Emergency"],
      });
    }
    await loadMediaList();
    setLoading(false);
  }

  async function loadMediaList() {
    const folders = ["gallery", "services", "seo", "library"];
    const collected: { name: string; path: string; url: string }[] = [];
    for (const folder of folders) {
      const { data } = await supabase.storage.from("media").list(folder, { limit: 100 });
      if (data) {
        for (const f of data) {
          if (f.name && !f.name.startsWith(".")) {
            const path = `${folder}/${f.name}`;
            const { data: u } = supabase.storage.from("media").getPublicUrl(path);
            collected.push({ name: f.name, path, url: u.publicUrl });
          }
        }
      }
    }
    setMediaFiles(collected);
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setAuthError(error.message);
  }

  function exportLeadsCsv() {
    const headers = ["Name", "Phone", "City", "Service", "Emergency", "Status", "Estimate", "Details"];
    const rows = filteredLeads.map((l) => [
      l.name, l.phone, l.city || "", l.service || "", l.is_emergency ? "YES" : "NO", l.status, l.estimate_amount ?? "", (l.details || "").replace(/\n/g, " "),
    ]);
    const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tmw-leads.csv";
    a.click();
    URL.revokeObjectURL(url);
    showToast("CSV экспортирован");
  }

  async function handleProjectDrop(targetId: string) {
    if (!dragProjId || dragProjId === targetId) return;
    const next = [...projects];
    const from = next.findIndex((p) => p.id === dragProjId);
    const to = next.findIndex((p) => p.id === targetId);
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    const reindexed = next.map((p, i) => ({ ...p, sort_order: i }));
    setProjects(reindexed);
    setDragProjId(null);
    for (const p of reindexed) {
      await supabase.from("our-work").update({ sort_order: p.sort_order }).eq("id", p.id);
    }
    showToast("Порядок проектов сохранён");
  }

  async function toggleEmergency() {
    const next = !settings.emergency_dispatch;
    setSettings((p) => ({ ...p, emergency_dispatch: next }));
    await supabase.from("site_settings").update({ emergency_dispatch: next }).eq("id", "main");
    showToast(`Emergency Dispatch: ${next ? "ON" : "OFF"}`);
  }

  async function updateLead(id: string, patch: Partial<Lead>) {
    await supabase.from("leads").update(patch).eq("id", id);
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));
    showToast("Заявка обновлена");
  }

  async function saveService(e: React.FormEvent) {
    e.preventDefault();
    try {
      let image_url: string | undefined;
      if (srvFile) image_url = await uploadToMedia(srvFile, "services");
      const payload: any = {
        code: srvCode,
        title: srvTitle.toUpperCase(),
        slug: srvSlug.trim() || makeSlug(srvTitle),
        subtitle: srvSubtitle.toUpperCase(),
        welding_types: srvWeldTypes.toUpperCase(),
        description: srvDesc,
        seo_title: srvSeoTitle,
        seo_description: srvSeoDesc,
        is_active: srvActive,
      };
      if (image_url) payload.image_url = image_url;
      if (editSrvId) {
        const { error } = await supabase.from("services").update(payload).eq("id", editSrvId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("services").insert({ ...payload, sort_order: services.length + 1 });
        if (error) throw error;
      }
      setEditSrvId(null); setSrvTitle(""); setSrvSlug(""); setSrvSubtitle(""); setSrvDesc(""); setSrvSeoTitle(""); setSrvSeoDesc(""); setSrvFile(null);
      showToast("Услуга сохранена");
      loadAll();
    } catch (err: any) {
      showToast("Ошибка: " + err.message);
    }
  }

  async function saveProject(e: React.FormEvent) {
    e.preventDefault();
    if (!projFile) return showToast("Выберите фото или видео");
    setUploadingProj(true);
    try {
      const publicUrl = await uploadToMedia(projFile, "gallery");
      const media_type = projFile.type.startsWith("video/") ? "video" : "image";
      const { error } = await supabase.from("our-work").insert({
        project_code: projCode.toUpperCase(),
        title: projTitle,
        category: projCategory,
        location: projLocation,
        spec: projSpec,
        media_url: publicUrl,
        media_type,
        featured: projFeatured,
        sort_order: projects.length,
      });
      if (error) throw error;
      setProjTitle(""); setProjSpec(""); setProjFile(null);
      showToast("Проект добавлен в Field Log");
      loadAll();
    } catch (err: any) {
      showToast("Ошибка: " + err.message);
    } finally {
      setUploadingProj(false);
    }
  }

  async function saveReview(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      author: revAuthor.toUpperCase(),
      company: revCompany.toUpperCase(),
      text: revText,
      rating: revRating,
      is_verified_google: revGoogle,
      is_visible: revVisible,
      sort_order: revOrder,
    };
    const { error } = editRevId
      ? await supabase.from("reviews").update(payload).eq("id", editRevId)
      : await supabase.from("reviews").insert(payload);
    if (error) return showToast("Ошибка: " + error.message);
    setEditRevId(null); setRevAuthor(""); setRevCompany(""); setRevText("");
    showToast("Отзыв сохранён");
    loadAll();
  }

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    try {
      let og_image_url = settings.og_image_url;
      if (ogFile) og_image_url = await uploadToMedia(ogFile, "seo");
      const { error } = await supabase.from("site_settings").upsert({
        ...settings,
        id: "main",
        og_image_url,
        updated_at: new Date().toISOString(),
      });
      if (error) throw error;
      setOgFile(null);
      setSettings((p) => ({ ...p, og_image_url }));
      showToast("Настройки сохранены");
    } catch (err: any) {
      showToast("Ошибка: " + err.message);
    }
  }

  async function uploadToLibrary(e: React.FormEvent) {
    e.preventDefault();
    if (!mediaFile) return;
    try {
      await uploadToMedia(mediaFile, "library");
      setMediaFile(null);
      showToast("Файл загружен в медиатеку");
      loadMediaList();
    } catch (err: any) {
      showToast("Ошибка: " + err.message);
    }
  }

  const activeNav = ALL_NAV_ITEMS.find((n) => n.id === tab) || ALL_NAV_ITEMS[0];
  const newLeadsCount = leads.filter((l) => l.status === "new").length;
  const emergencyCount = leads.filter((l) => l.is_emergency && l.status !== "archived" && l.status !== "completed").length;
  const filteredLeads = leads.filter((l) => {
    if (filterStatus !== "all" && l.status !== filterStatus) return false;
    if (filterEmergency && !l.is_emergency) return false;
    if (filterCity && !(l.city || "").toLowerCase().includes(filterCity.toLowerCase())) return false;
    return true;
  });

  if (checkingAuth) {
    return <div className="min-h-screen bg-concrete text-carbon font-mono flex items-center justify-center">ЗАГРУЗКА TMW CMS...</div>;
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-concrete text-carbon flex items-center justify-center p-4">
        <div className="bg-white border-2 border-carbon max-w-md w-full p-8 shadow-[8px_8px_0px_#141414]">
          <div className="font-mono text-[11px] uppercase bg-acid inline-block px-2 py-0.5 border border-carbon font-bold mb-3">
            TMW ADMIN PORTAL
          </div>
          <h1 className="font-display text-4xl uppercase mb-6">{t.loginTitle}</h1>
          {authError && <div className="mb-4 border border-red-600 bg-red-50 text-red-700 font-mono text-xs p-3">{authError}</div>}
          <form onSubmit={handleLogin} className="space-y-4 font-mono text-xs">
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="EMAIL" className="w-full border border-carbon bg-concrete/30 p-3" />
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="PASSWORD" className="w-full border border-carbon bg-concrete/30 p-3" />
            <button type="submit" className="w-full bg-acid hover:bg-carbon hover:text-acid text-carbon border border-carbon font-bold uppercase py-3.5 cursor-pointer">
              {t.loginBtn}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const surface = darkMode ? "bg-[#1a1a1a] text-white border-white/15" : "bg-white text-carbon border-carbon";
  const pageBg = darkMode ? "bg-[#111] text-white" : "bg-concrete text-carbon";

  return (
    <div className={`min-h-screen flex ${pageBg}`}>
      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={() => setMobileMenuOpen(false)} />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen bg-carbon text-white border-r border-white/15 flex flex-col transition-all duration-200 ${
          sidebarCollapsed ? "lg:w-16" : "lg:w-64"
        } ${mobileMenuOpen ? "translate-x-0 w-64" : "-translate-x-full lg:translate-x-0"}`}
      >
        <div className="h-14 border-b border-white/15 px-3 flex items-center justify-between shrink-0">
          {!sidebarCollapsed && <span className="bg-acid text-carbon px-2 py-0.5 font-mono text-xs font-bold uppercase">TMW CMS</span>}
          <button
            onClick={() => setSidebarCollapsed((v) => !v)}
            className="hidden lg:flex p-1.5 hover:bg-white/10 cursor-pointer"
            title="Свернуть сайдбар"
          >
            {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-2 space-y-5 font-mono text-xs">
          {ADMIN_NAV_GROUPS.map((group) => (
            <div key={getGroupLabel(group.title, lang)}>
              {!sidebarCollapsed && (
                <div className="px-2.5 mb-1.5 text-[10px] uppercase tracking-wider text-white/40">
                  {getGroupLabel(group.title, lang)}
                </div>
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => { setTab(item.id); setMobileMenuOpen(false); }}
                      title={sidebarCollapsed ? item.label : undefined}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-2 text-left transition-colors cursor-pointer ${
                        active ? "bg-acid text-carbon font-bold" : "text-white/80 hover:bg-white/10"
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      {!sidebarCollapsed && <span className="truncate">{getNavLabel(item.id, lang, item.label)}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-2 border-t border-white/15 font-mono text-xs">
          <button
            onClick={() => supabase.auth.signOut()}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 text-white/70 hover:text-acid hover:bg-white/10 cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!sidebarCollapsed && <span>{t.logout}</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar with Breadcrumbs & Cmd+K */}
        <header className={`sticky top-0 z-30 h-14 border-b px-4 sm:px-6 flex items-center justify-between gap-4 font-mono text-xs ${surface}`}>
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={() => setMobileMenuOpen(true)} className="lg:hidden p-1.5 border border-current cursor-pointer">
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 truncate">
              <span className="opacity-50">Admin</span>
              <span className="opacity-50">/</span>
              <span className="opacity-70 hidden sm:inline">{getGroupLabel(activeNav.group, lang)}</span>
              <span className="opacity-50 hidden sm:inline">/</span>
              <span className="font-bold uppercase">{getNavLabel(activeNav.id, lang, activeNav.label)}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setCmdOpen(true)}
              className="hidden sm:flex items-center gap-2 border border-current/30 px-3 py-1.5 hover:bg-acid hover:text-carbon cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              <span>{t.search}</span>
              <kbd className="text-[10px] opacity-60">⌘K</kbd>
            </button>
            <div className="flex border border-current/30 font-mono text-[10px] font-bold">
              <button
                type="button"
                onClick={() => changeLang("ru")}
                className={`px-2 py-1.5 cursor-pointer ${lang === "ru" ? "bg-acid text-carbon" : "hover:bg-white/10"}`}
              >
                RU
              </button>
              <button
                type="button"
                onClick={() => changeLang("en")}
                className={`px-2 py-1.5 cursor-pointer border-l border-current/30 ${lang === "en" ? "bg-acid text-carbon" : "hover:bg-white/10"}`}
              >
                EN
              </button>
            </div>
            <button
              onClick={() => setDarkMode((v) => !v)}
              className="p-2 border border-current/30 hover:bg-acid hover:text-carbon cursor-pointer"
              title="Переключить тему"
            >
              {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
            <Link href="/" className="hidden md:flex items-center gap-1 border border-current/30 px-3 py-1.5 hover:bg-acid hover:text-carbon">
              <span>{t.site}</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </header>

        <main className="p-4 sm:p-6 max-w-[1400px] w-full mx-auto space-y-6">
          {loading && <div className="font-mono text-xs opacity-60">{t.syncing}</div>}

          {/* DASHBOARD */}
          {tab === "dashboard" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono">
                <div className={`border p-6 ${surface}`}>
                  <div className="text-xs opacity-60 uppercase">{t.newLeads}</div>
                  <div className="font-display text-5xl mt-2">{newLeadsCount}</div>
                </div>
                <div className={`border p-6 ${surface}`}>
                  <div className="text-xs opacity-60 uppercase">{t.urgentLeads}</div>
                  <div className="font-display text-5xl mt-2 text-red-600">{emergencyCount}</div>
                </div>
                <div className="border border-carbon bg-carbon text-white p-6 flex flex-col justify-between">
                  <div className="text-xs text-acid uppercase">Emergency Dispatch</div>
                  <div className="flex items-center justify-between mt-3">
                    <span className="font-display text-3xl">{settings.emergency_dispatch ? "ON" : "OFF"}</span>
                    <button onClick={toggleEmergency} className={`px-4 py-2 text-xs font-bold uppercase border cursor-pointer ${settings.emergency_dispatch ? "bg-acid text-carbon border-acid" : "border-white"}`}>
                      TOGGLE
                    </button>
                  </div>
                </div>
              </div>
              <div className={`border p-6 ${surface}`}>
                <h2 className="font-display text-2xl uppercase mb-4">{t.recentLeads}</h2>
                <div className="overflow-x-auto">
                  <table className="w-full font-mono text-xs text-left">
                    <thead>
                      <tr className="border-b border-current/20 uppercase opacity-70">
                        <th className="py-2 pr-4">Клиент</th>
                        <th className="py-2 pr-4">Телефон</th>
                        <th className="py-2 pr-4">Услуга</th>
                        <th className="py-2 pr-4">Статус</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-current/10">
                      {leads.slice(0, 6).map((l) => (
                        <tr key={l.id}>
                          <td className="py-2.5 pr-4 font-bold">{l.name}</td>
                          <td className="py-2.5 pr-4">{l.phone}</td>
                          <td className="py-2.5 pr-4">{l.service}</td>
                          <td className="py-2.5 pr-4 uppercase">{l.status.replace("_", " ")}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* LEADS */}
          {tab === "leads" && (
            <div className={`border p-6 space-y-4 ${surface}`}>
              <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
                <h2 className="font-display text-3xl uppercase">Входящие лиды ({filteredLeads.length})</h2>
                <div className="flex flex-wrap gap-2">
                  <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="border border-current/30 bg-transparent p-2 uppercase">
                    <option value="all">Все статусы</option>
                    {LEAD_STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                  </select>
                  <input value={filterCity} onChange={(e) => setFilterCity(e.target.value)} placeholder="Город..." className="border border-current/30 bg-transparent p-2" />
                  <label className="flex items-center gap-1.5 border border-current/30 px-3 py-2 cursor-pointer">
                    <input type="checkbox" checked={filterEmergency} onChange={(e) => setFilterEmergency(e.target.checked)} />
                    <span>Emergency</span>
                  </label>
                  <button onClick={exportLeadsCsv} className="flex items-center gap-1.5 bg-acid text-carbon border border-carbon px-3 py-2 font-bold uppercase cursor-pointer">
                    <Download className="w-3.5 h-3.5" /> CSV
                  </button>
                </div>
              </div>
              <div className="space-y-3 font-mono text-xs">
                {filteredLeads.map((l) => (
                  <div key={l.id} className="border border-current/20 p-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
                    <div className="lg:col-span-5 space-y-1">
                      <div className="font-bold text-sm">{l.name} {l.is_emergency && <span className="bg-red-600 text-white px-1 text-[10px]">URGENT</span>}</div>
                      <div>{l.phone} • {l.city || "Tampa Bay"}</div>
                      <div className="opacity-70">{l.service}</div>
                    </div>
                    <div className="lg:col-span-4 opacity-80">{l.details}</div>
                    <div className="lg:col-span-3 flex flex-col gap-2">
                      <select value={l.status} onChange={(e) => updateLead(l.id, { status: e.target.value as Lead["status"] })} className="border border-current/30 bg-transparent p-2 uppercase">
                        {LEAD_STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                      </select>
                      <input type="number" placeholder="Смета ($)" defaultValue={l.estimate_amount ?? ""} onBlur={(e) => updateLead(l.id, { estimate_amount: e.target.value ? Number(e.target.value) : null })} className="border border-current/30 bg-transparent p-2" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SERVICES */}
          {tab === "services" && <AdminSiteContentManager lang={lang} initialTab="services" />}

          {/* PROJECTS WITH DRAG-AND-DROP */}
          {tab === "our-work" && <AdminOurWorkManager lang={lang} />}

          {/* REVIEWS */}
          {tab === "reviews" && <AdminSiteContentManager lang={lang} initialTab="reviews" />}

          {/* PAGES / HERO */}
          {tab === "pages" && <AdminSiteContentManager lang={lang} initialTab="hero" />}

          {/* MEDIA LIBRARY */}
          {tab === "media" && (
            <div className="space-y-4">
              <form onSubmit={uploadToLibrary} className={`border p-4 flex flex-wrap items-center gap-3 font-mono text-xs ${surface}`}>
                <input type="file" required accept="image/*,video/*,.pdf" onChange={(e) => setMediaFile(e.target.files?.[0] || null)} className="border border-current/30 p-2" />
                <button type="submit" className="flex items-center gap-1.5 bg-acid text-carbon border border-carbon px-4 py-2 font-bold uppercase cursor-pointer">
                  <Upload className="w-3.5 h-3.5" /> Загрузить в медиатеку
                </button>
              </form>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {mediaFiles.map((f) => (
                  <div key={f.path} className={`border overflow-hidden font-mono text-[10px] ${surface}`}>
                    <div className="h-32 bg-carbon flex items-center justify-center overflow-hidden">
                      <img src={f.url} alt={f.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="p-2 flex items-center justify-between gap-2">
                      <span className="truncate">{f.name}</span>
                      <div className="flex gap-1 shrink-0">
                        <button onClick={() => { navigator.clipboard.writeText(f.url); showToast("URL скопирован"); }} className="p-1 border border-current/30 hover:bg-acid hover:text-carbon cursor-pointer"><Copy className="w-3 h-3" /></button>
                        <button onClick={async () => { await supabase.storage.from("media").remove([f.path]); loadMediaList(); showToast("Удалено"); }} className="p-1 border border-red-600 text-red-600 hover:bg-red-600 hover:text-white cursor-pointer"><Trash2 className="w-3 h-3" /></button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "users" && <AdminUsersManager lang={lang} />}

          {/* SETTINGS */}
          {tab === "settings" && <AdminSiteContentManager lang={lang} initialTab="brand" />}
        </main>
      </div>

      {/* Command Palette Cmd+K */}
      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} onSelect={(id) => setTab(id)} />

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-carbon text-acid border border-acid px-4 py-3 font-mono text-xs font-bold shadow-[4px_4px_0px_#FF6A00]">
          {toast}
        </div>
      )}
    
      {confirmSaveOpen && (
        <div className="fixed inset-0 z-50 bg-carbon/70 flex items-center justify-center p-4">
          <div className="bg-white border-2 border-carbon max-w-md w-full p-6 shadow-[8px_8px_0px_#141414] font-mono space-y-5">
            <h3 className="font-display text-2xl uppercase">
              {t.confirmTitle}
            </h3>
            <label className="flex items-start gap-3 text-xs cursor-pointer select-none">
              <input
                type="checkbox"
                checked={confirmSaveChecked}
                onChange={(e) => setConfirmSaveChecked(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-[#FF6A00]"
              />
              <span className="font-bold uppercase">
                {t.confirmQuestion}
              </span>
            </label>
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                disabled={!confirmSaveChecked}
                onClick={() => {
                  window.dispatchEvent(new Event("tmw-admin-save"));
                  setConfirmSaveOpen(false);
                  setConfirmSaveChecked(false);
                }}
                className="flex-1 bg-acid hover:bg-carbon hover:text-acid text-carbon border border-carbon py-2.5 text-xs font-bold uppercase cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >{t.yes}</button>
              <button
                type="button"
                onClick={() => {
                  setConfirmSaveOpen(false);
                  setConfirmSaveChecked(false);
                }}
                className="flex-1 bg-white hover:bg-carbon hover:text-acid text-carbon border border-carbon py-2.5 text-xs font-bold uppercase cursor-pointer"
              >{t.no}</button>
            </div>
          </div>
        </div>
      )}
</div>
  );
}
