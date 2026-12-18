"use client";

import { useEffect, useState } from "react";
import {
  X,
  Phone,
  Mail,
  MessageSquare,
  Copy,
  Check,
  AlertTriangle,
  Plus,
  Clock,
  CheckCircle2,
  Circle,
  Send,
  Globe,
  Tag,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

export type CrmLead = {
  id: string;
  name: string;
  phone: string;
  email?: string | null;
  city?: string | null;
  service?: string | null;
  details?: string | null;
  status: string;
  estimate_amount?: number | null;
  is_emergency?: boolean | null;
  source?: string | null;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
  referrer?: string | null;
  priority?: string | null;
  tags?: string[] | null;
  assigned_to?: string | null;
  loss_reason?: string | null;
  visited_pages?: string[] | null;
  created_at: string;
};

type Activity = {
  id: string;
  lead_id: string;
  type: string;
  author: string;
  content: string;
  created_at: string;
};

type Task = {
  id: string;
  lead_id: string;
  title: string;
  due_at: string | null;
  is_done: boolean;
  assigned_to: string | null;
  created_at: string;
};

const STAGES = [
  { id: "new", label: "NEW" },
  { id: "estimate_sent", label: "ESTIMATE SENT" },
  { id: "scheduled", label: "SCHEDULED" },
  { id: "completed", label: "COMPLETED" },
  { id: "archived", label: "LOST / ARCHIVED" },
];

const LOSS_REASONS = [
  "Too expensive",
  "No response / Ghosted",
  "Chose competitor",
  "Project cancelled",
  "Out of service area",
  "Duplicate / Spam",
];

const TEMPLATES = [
  {
    title: "Первичный контакт",
    text: "Hi {name}! This is Tampa Mobile Welding. We received your request regarding {service}. When is a good time for a quick call or to send photos for an estimate?",
  },
  {
    title: "Смета отправлена",
    text: "Hi {name}, we have sent your estimate of ${estimate} for {service}. Please let us know if you have any questions or want to schedule a time!",
  },
  {
    title: "Напоминание / Follow-up",
    text: "Hi {name}, just checking in on your welding project in {city}. Are you still looking to get this done soon?",
  },
];

export default function LeadDetailDrawer({
  lead,
  allLeads,
  onClose,
  onUpdated,
}: {
  lead: CrmLead;
  allLeads: CrmLead[];
  onClose: () => void;
  onUpdated: (updated: CrmLead) => void;
}) {
  const [data, setData] = useState<CrmLead>(lead);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [noteText, setNoteText] = useState("");
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDue, setNewTaskDue] = useState("");
  const [newTag, setNewTag] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const [lossModalOpen, setLossModalOpen] = useState(false);
  const [selectedLossReason, setSelectedLossReason] = useState(LOSS_REASONS[0]);
  const [validationMsg, setValidationMsg] = useState("");

  useEffect(() => {
    setData(lead);
    loadRelations(lead.id);
  }, [lead.id]);

  async function loadRelations(leadId: string) {
    const [actRes, taskRes] = await Promise.all([
      supabase
        .from("lead_activities")
        .select("*")
        .eq("lead_id", leadId)
        .order("created_at", { ascending: false }),
      supabase
        .from("lead_tasks")
        .select("*")
        .eq("lead_id", leadId)
        .order("is_done", { ascending: true })
        .order("due_at", { ascending: true }),
    ]);
    if (actRes.data) setActivities(actRes.data as Activity[]);
    if (taskRes.data) setTasks(taskRes.data as Task[]);
  }

  const cleanPhone = (data.phone || "").replace(/\D/g, "");
  const duplicates = allLeads.filter(
    (l) =>
      l.id !== data.id &&
      cleanPhone.length >= 7 &&
      (l.phone || "").replace(/\D/g, "") === cleanPhone
  );

  async function updateField(patch: Partial<CrmLead>) {
    const { error } = await supabase.from("leads").update(patch).eq("id", data.id);
    if (error) {
      setValidationMsg("Save error: " + error.message);
      return;
    }
    const next = { ...data, ...patch };
    setData(next);
    onUpdated(next);
    setValidationMsg("");
  }

  async function addActivity(type: string, content: string) {
    const { data: inserted } = await supabase
      .from("lead_activities")
      .insert({ lead_id: data.id, type, content, author: "Admin" })
      .select()
      .single();
    if (inserted) {
      setActivities((prev) => [inserted as Activity, ...prev]);
    }
  }

  async function handleStageClick(nextStage: string) {
    setValidationMsg("");
    if (nextStage === data.status) return;

    // Валидация обязательных полей при смене этапа
    if (
      (nextStage === "estimate_sent" || nextStage === "scheduled" || nextStage === "completed") &&
      (!data.estimate_amount || Number(data.estimate_amount) <= 0)
    ) {
      setValidationMsg(
        "Заполните сумму сметы ($) в левой колонке, прежде чем перевести лид на этот этап."
      );
      return;
    }

    if (nextStage === "archived") {
      setLossModalOpen(true);
      return;
    }

    await updateField({ status: nextStage, loss_reason: null });
    await addActivity("status_change", `Статус изменён: ${data.status} → ${nextStage}`);

    // Авто-задача при отправке сметы
    if (nextStage === "estimate_sent") {
      const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
      const { data: task } = await supabase
        .from("lead_tasks")
        .insert({
          lead_id: data.id,
          title: "Follow up on sent estimate",
          due_at: tomorrow,
        })
        .select()
        .single();
      if (task) setTasks((prev) => [task as Task, ...prev]);
    }
  }

  async function confirmLoss() {
    await updateField({ status: "archived", loss_reason: selectedLossReason });
    await addActivity("status_change", `Закрыт в отказ. Причина: ${selectedLossReason}`);
    setLossModalOpen(false);
  }

  async function handleSendNote(e: React.FormEvent) {
    e.preventDefault();
    if (!noteText.trim()) return;
    await addActivity("note", noteText.trim());
    setNoteText("");
  }

  async function handleAddTask(e: React.FormEvent) {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const { data: inserted } = await supabase
      .from("lead_tasks")
      .insert({
        lead_id: data.id,
        title: newTaskTitle.trim(),
        due_at: newTaskDue ? new Date(newTaskDue).toISOString() : null,
      })
      .select()
      .single();
    if (inserted) {
      setTasks((prev) => [inserted as Task, ...prev]);
      setNewTaskTitle("");
      setNewTaskDue("");
    }
  }

  async function toggleTask(t: Task) {
    const nextDone = !t.is_done;
    await supabase.from("lead_tasks").update({ is_done: nextDone }).eq("id", t.id);
    setTasks((prev) =>
      prev.map((item) => (item.id === t.id ? { ...item, is_done: nextDone } : item))
    );
  }

  async function handleAddTag(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = newTag.trim().toLowerCase();
    if (!cleaned) return;
    const currentTags = data.tags || [];
    if (!currentTags.includes(cleaned)) {
      await updateField({ tags: [...currentTags, cleaned] });
    }
    setNewTag("");
  }

  async function removeTag(tag: string) {
    await updateField({ tags: (data.tags || []).filter((t) => t !== tag) });
  }

  function applyTemplate(tplText: string) {
    const filled = tplText
      .replace("{name}", data.name || "there")
      .replace("{service}", data.service || "welding")
      .replace("{city}", data.city || "Tampa Bay")
      .replace("{estimate}", String(data.estimate_amount || "TBD"));
    setNoteText(filled);
  }

  function copyValue(val: string, key: string) {
    navigator.clipboard.writeText(val);
    setCopied(key);
    setTimeout(() => setCopied(null), 1500);
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4">
      <div className="bg-concrete border-2 border-carbon w-full max-w-[1440px] h-[94vh] flex flex-col shadow-[8px_8px_0px_#141414] overflow-hidden">
        {/* ВЕРХНЯЯ ПАНЕЛЬ + ИНТЕРАКТИВНЫЙ ПРОГРЕСС-БАР ВОРОНКИ */}
        <div className="bg-carbon text-white px-4 py-3 flex flex-col gap-3 shrink-0">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <span className="bg-acid text-carbon font-mono text-[10px] font-bold px-2 py-0.5 uppercase shrink-0">
                CRM CARD
              </span>
              <h2 className="font-display text-2xl sm:text-3xl tracking-wide truncate">
                {data.name}
              </h2>
              {data.is_emergency && (
                <span className="bg-red-600 text-white font-mono text-[10px] font-bold px-2 py-0.5 uppercase shrink-0">
                  EMERGENCY
                </span>
              )}
              {duplicates.length > 0 && (
                <span className="bg-amber-400 text-carbon font-mono text-[10px] font-bold px-2 py-0.5 uppercase flex items-center gap-1 shrink-0">
                  <AlertTriangle className="w-3 h-3" />
                  ДУБЛЬ ({duplicates.length})
                </span>
              )}
            </div>
            <button
              onClick={onClose}
              className="p-1.5 border border-white/30 hover:border-acid hover:text-acid cursor-pointer"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
            {STAGES.map((stage, idx) => {
              const active = data.status === stage.id;
              return (
                <button
                  key={stage.id}
                  onClick={() => handleStageClick(stage.id)}
                  className={`px-3 py-1.5 border transition-colors cursor-pointer uppercase font-bold ${
                    active
                      ? stage.id === "archived"
                        ? "bg-red-600 text-white border-red-400"
                        : "bg-acid text-carbon border-acid"
                      : "bg-white/10 text-white/80 border-white/20 hover:bg-white/20"
                  }`}
                >
                  {idx + 1}. {stage.label}
                </button>
              );
            })}
          </div>

          {validationMsg && (
            <div className="bg-red-500/20 border border-red-400 text-red-100 font-mono text-xs px-3 py-1.5">
              {validationMsg}
            </div>
          )}
        </div>

        {/* ТРЕХКОЛОНОЧНЫЙ ИНТЕРФЕЙС */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden min-h-0">
          {/* ЛЕВАЯ КОЛОНКА: ПРОФИЛЬ И КОНТЕКСТ */}
          <div className="lg:col-span-3 border-r border-carbon bg-white overflow-y-auto p-4 space-y-4 font-mono text-xs">
            <div className="font-bold uppercase text-[10px] tracking-wider text-carbon/60">
              Профиль и контакты
            </div>

            <div className="space-y-2.5">
              <div>
                <label className="block text-[10px] uppercase text-carbon/60 mb-0.5">
                  Телефон
                </label>
                <div className="flex items-center gap-1">
                  <input
                    defaultValue={data.phone}
                    onBlur={(e) => {
                      if (e.target.value !== data.phone) {
                        updateField({ phone: e.target.value });
                      }
                    }}
                    className="w-full border border-carbon/30 focus:border-carbon px-2 py-1.5 bg-concrete/20 outline-none"
                  />
                  <button
                    onClick={() => copyValue(data.phone, "phone")}
                    className="p-1.5 border border-carbon/30 hover:bg-acid cursor-pointer"
                    title="Копировать"
                  >
                    {copied === "phone" ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Быстрая связь (Click-to-Call и мессенджеры) */}
              <div className="grid grid-cols-4 gap-1">
                <a
                  href={`tel:${data.phone}`}
                  className="flex flex-col items-center justify-center py-1.5 border border-carbon bg-acid hover:bg-carbon hover:text-acid text-[10px] font-bold"
                >
                  <Phone className="w-3.5 h-3.5 mb-0.5" />
                  CALL
                </a>
                <a
                  href={`https://wa.me/${cleanPhone}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex flex-col items-center justify-center py-1.5 border border-carbon hover:bg-green-500 hover:text-white text-[10px] font-bold"
                >
                  <MessageSquare className="w-3.5 h-3.5 mb-0.5" />
                  WA
                </a>
                <a
                  href={`sms:${data.phone}`}
                  className="flex flex-col items-center justify-center py-1.5 border border-carbon hover:bg-carbon hover:text-white text-[10px] font-bold"
                >
                  <Send className="w-3.5 h-3.5 mb-0.5" />
                  SMS
                </a>
                <a
                  href={data.email ? `mailto:${data.email}` : "#"}
                  className="flex flex-col items-center justify-center py-1.5 border border-carbon hover:bg-carbon hover:text-white text-[10px] font-bold"
                >
                  <Mail className="w-3.5 h-3.5 mb-0.5" />
                  MAIL
                </a>
              </div>

              <div>
                <label className="block text-[10px] uppercase text-carbon/60 mb-0.5">
                  Email
                </label>
                <input
                  defaultValue={data.email || ""}
                  placeholder="client@email.com"
                  onBlur={(e) => updateField({ email: e.target.value })}
                  className="w-full border border-carbon/30 focus:border-carbon px-2 py-1.5 bg-concrete/20 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] uppercase text-carbon/60 mb-0.5">
                    Смета ($) *
                  </label>
                  <input
                    type="number"
                    defaultValue={data.estimate_amount ?? ""}
                    placeholder="0"
                    onBlur={(e) =>
                      updateField({
                        estimate_amount: e.target.value ? Number(e.target.value) : null,
                      })
                    }
                    className="w-full border border-carbon px-2 py-1.5 bg-acid/20 font-bold outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase text-carbon/60 mb-0.5">
                    Приоритет
                  </label>
                  <select
                    value={data.priority || "normal"}
                    onChange={(e) => updateField({ priority: e.target.value })}
                    className="w-full border border-carbon/30 px-2 py-1.5 bg-white outline-none uppercase"
                  >
                    <option value="low">LOW</option>
                    <option value="normal">NORMAL</option>
                    <option value="high">HIGH</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase text-carbon/60 mb-0.5">
                  Город / Локация
                </label>
                <input
                  defaultValue={data.city || "Tampa Bay"}
                  onBlur={(e) => updateField({ city: e.target.value })}
                  className="w-full border border-carbon/30 focus:border-carbon px-2 py-1.5 bg-concrete/20 outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase text-carbon/60 mb-0.5">
                  Ответственный
                </label>
                <input
                  defaultValue={data.assigned_to || ""}
                  placeholder="Имя менеджера"
                  onBlur={(e) => updateField({ assigned_to: e.target.value })}
                  className="w-full border border-carbon/30 focus:border-carbon px-2 py-1.5 bg-concrete/20 outline-none"
                />
              </div>
            </div>

            {/* ТЕГИ */}
            <div className="border-t border-carbon/15 pt-3 space-y-2">
              <div className="font-bold uppercase text-[10px] tracking-wider text-carbon/60 flex items-center gap-1">
                <Tag className="w-3 h-3" /> Теги
              </div>
              <div className="flex flex-wrap gap-1">
                {(data.tags || []).map((t) => (
                  <span
                    key={t}
                    className="bg-concrete border border-carbon px-1.5 py-0.5 text-[10px] flex items-center gap-1"
                  >
                    {t}
                    <button
                      onClick={() => removeTag(t)}
                      className="text-red-700 cursor-pointer font-bold"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <form onSubmit={handleAddTag} className="flex gap-1">
                <input
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  placeholder="Добавить тег..."
                  className="w-full border border-carbon/30 px-2 py-1 text-[11px]"
                />
                <button
                  type="submit"
                  className="border border-carbon px-2 bg-white hover:bg-acid cursor-pointer"
                >
                  +
                </button>
              </form>
            </div>

            {/* ИСТОЧНИК И UTM */}
            <div className="border-t border-carbon/15 pt-3 space-y-1 text-[11px]">
              <div className="font-bold uppercase text-[10px] tracking-wider text-carbon/60 flex items-center gap-1 mb-1">
                <Globe className="w-3 h-3" /> Источник и UTM
              </div>
              <div>
                Источник: <b>{data.source || "website"}</b>
              </div>
              {data.utm_source && <div>UTM Source: {data.utm_source}</div>}
              {data.utm_medium && <div>UTM Medium: {data.utm_medium}</div>}
              {data.utm_campaign && <div>UTM Campaign: {data.utm_campaign}</div>}
              {data.referrer && <div className="truncate">Referrer: {data.referrer}</div>}
              {data.loss_reason && (
                <div className="mt-2 p-2 border border-red-600 bg-red-50 text-red-800">
                  Причина отказа: <b>{data.loss_reason}</b>
                </div>
              )}
            </div>
          </div>

          {/* ЦЕНТРАЛЬНАЯ КОЛОНКА: ЛЕНТА АКТИВНОСТИ И КОММУНИКАЦИЙ */}
          <div className="lg:col-span-6 border-r border-carbon bg-concrete/40 flex flex-col overflow-hidden">
            <div className="p-4 border-b border-carbon bg-white space-y-2 shrink-0">
              <div className="flex items-center justify-between gap-2 font-mono text-xs">
                <span className="font-bold uppercase">Новая заметка / сообщение</span>
                <select
                  onChange={(e) => {
                    const tpl = TEMPLATES[Number(e.target.value)];
                    if (tpl) applyTemplate(tpl.text);
                    e.target.value = "";
                  }}
                  defaultValue=""
                  className="border border-carbon px-2 py-1 text-[11px] bg-concrete/30 cursor-pointer"
                >
                  <option value="" disabled>
                    Шаблон ответа...
                  </option>
                  {TEMPLATES.map((tpl, i) => (
                    <option key={i} value={i}>
                      {tpl.title}
                    </option>
                  ))}
                </select>
              </div>
              <form onSubmit={handleSendNote} className="space-y-2">
                <textarea
                  rows={3}
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Напишите комментарий по клиенту, итог звонка или вставьте шаблон..."
                  className="w-full border border-carbon p-2.5 text-xs font-mono bg-white outline-none"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="bg-acid hover:bg-carbon hover:text-acid text-carbon border border-carbon font-mono text-xs font-bold uppercase px-4 py-1.5 cursor-pointer"
                  >
                    Добавить в ленту →
                  </button>
                </div>
              </form>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {/* Исходная заявка */}
              <div className="bg-white border border-carbon p-3 font-mono text-xs">
                <div className="flex justify-between text-[10px] text-carbon/60 mb-1 uppercase">
                  <span className="bg-acid text-carbon px-1.5 font-bold">ЗАЯВКА</span>
                  <span>{new Date(data.created_at).toLocaleString()}</span>
                </div>
                <div className="font-bold mb-1">{data.service || "GENERAL INQUIRY"}</div>
                <div className="text-carbon/80 whitespace-pre-wrap">
                  {data.details || "Без описания"}
                </div>
              </div>

              {activities.map((a) => (
                <div key={a.id} className="bg-white border border-carbon/40 p-3 font-mono text-xs">
                  <div className="flex justify-between text-[10px] text-carbon/60 mb-1 uppercase">
                    <span className="font-bold">
                      {a.type === "status_change" ? "СТАТУС" : "ЗАМЕТКА"} • {a.author}
                    </span>
                    <span>{new Date(a.created_at).toLocaleString()}</span>
                  </div>
                  <div className="whitespace-pre-wrap">{a.content}</div>
                </div>
              ))}
            </div>
          </div>

          {/* ПРАВАЯ КОЛОНКА: ЗАДАЧИ И СЛЕДУЮЩИЕ ШАГИ */}
          <div className="lg:col-span-3 bg-white overflow-y-auto p-4 space-y-4 font-mono text-xs">
            <div className="font-bold uppercase text-[10px] tracking-wider text-carbon/60">
              Задачи и следующие шаги ({tasks.filter((t) => !t.is_done).length})
            </div>

            <form onSubmit={handleAddTask} className="space-y-2 border border-carbon/20 p-2.5 bg-concrete/20">
              <input
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Что сделать? (например, перезвонить)"
                className="w-full border border-carbon/30 px-2 py-1.5 bg-white outline-none"
              />
              <input
                type="datetime-local"
                value={newTaskDue}
                onChange={(e) => setNewTaskDue(e.target.value)}
                className="w-full border border-carbon/30 px-2 py-1.5 bg-white text-[11px] outline-none"
              />
              <button
                type="submit"
                className="w-full bg-carbon text-acid hover:bg-acid hover:text-carbon border border-carbon font-bold uppercase py-1.5 flex items-center justify-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Поставить задачу
              </button>
            </form>

            <div className="space-y-2">
              {tasks.length === 0 ? (
                <div className="text-carbon/50 text-[11px] py-4 text-center border border-dashed border-carbon/30">
                  Нет задач. Запланируйте следующее касание!
                </div>
              ) : (
                tasks.map((t) => {
                  const isOverdue =
                    !t.is_done && t.due_at && new Date(t.due_at).getTime() < Date.now();
                  return (
                    <div
                      key={t.id}
                      onClick={() => toggleTask(t)}
                      className={`border p-2.5 cursor-pointer flex items-start gap-2 transition-colors ${
                        t.is_done
                          ? "bg-concrete/30 border-carbon/20 line-through text-carbon/50"
                          : isOverdue
                          ? "bg-red-50 border-red-600 text-red-900"
                          : "bg-white border-carbon/40 hover:bg-acid/20"
                      }`}
                    >
                      {t.is_done ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-green-700" />
                      ) : (
                        <Circle className="w-4 h-4 shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0">
                        <div className="font-bold break-words">{t.title}</div>
                        {t.due_at && (
                          <div className="text-[10px] flex items-center gap-1 mt-0.5 opacity-80">
                            <Clock className="w-3 h-3" />
                            {new Date(t.due_at).toLocaleString()}
                            {isOverdue && " • ПРОСРОЧЕНО"}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>

      {/* МОДАЛКА ПРИЧИНЫ ОТКАЗА */}
      {lossModalOpen && (
        <div className="fixed inset-0 z-60 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-white border-2 border-carbon p-6 max-w-md w-full shadow-[6px_6px_0px_#141414] font-mono text-xs space-y-4">
            <h3 className="font-display text-2xl uppercase">ПРИЧИНА ОТКАЗА</h3>
            <p className="text-carbon/70">
              Выберите причину, почему клиент не стал заказывать (для аналитики продаж):
            </p>
            <select
              value={selectedLossReason}
              onChange={(e) => setSelectedLossReason(e.target.value)}
              className="w-full border border-carbon p-2.5 bg-white"
            >
              {LOSS_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setLossModalOpen(false)}
                className="border border-carbon px-4 py-2 uppercase cursor-pointer"
              >
                Отмена
              </button>
              <button
                onClick={confirmLoss}
                className="bg-red-600 text-white border border-carbon px-4 py-2 font-bold uppercase cursor-pointer"
              >
                Закрыть в отказ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
