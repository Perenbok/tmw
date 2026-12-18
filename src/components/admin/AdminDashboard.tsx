"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Plus,
  ShoppingCart,
  Users,
  Megaphone,
  DollarSign,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

type Lead = {
  id: string;
  name: string;
  phone: string;
  city: string | null;
  service: string | null;
  status: "new" | "estimate_sent" | "scheduled" | "completed" | "archived";
  estimate_amount: number | null;
  created_at: string;
};

type Visit = {
  id: string;
  is_ad: boolean;
  utm_source: string | null;
  created_at: string;
};

const STATUS_COLORS: Record<string, string> = {
  new: "#F5B041",
  estimate_sent: "#3498DB",
  scheduled: "#9B59B6",
  completed: "#10B981",
  archived: "#6B7280",
};

const COPY = {
  ru: {
    title: "Мой дашборд",
    subtitle: "Трафик и заказы в реальном времени",
    totalOrders: "Всего заказов",
    newOrders: "Новые заказы",
    totalTraffic: "Общий трафик",
    adTraffic: "Трафик с рекламы",
    totalRevenue: "Сумма смет ($)",
    trafficChartTitle: "Трафик: Общий vs Реклама (7 дней)",
    totalTrafficName: "Общий трафик",
    adTrafficName: "С рекламы",
    adShareTitle: "Доля рекламного трафика",
    adsLabel: "Реклама",
    organicLabel: "Органика / Прямые",
    weeklyOrdersTitle: "Заказы по дням недели",
    ordersCountName: "Заказов",
    orderStatusesTitle: "Статусы заказов",
    trafficTrendTitle: "Тренд трафика",
    trendTotal: "Общий",
    trendAds: "Реклама",
    recentOrdersTitle: "Последние заказы",
    allOrders: "Все заказы →",
    colName: "Имя",
    colPhone: "Телефон",
    colCityService: "Город / Услуга",
    colStatus: "Статус",
    colEstimate: "Смета",
    locale: "ru-RU",
    days: ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"],
    statuses: {
      new: "Новый",
      estimate_sent: "Смета",
      scheduled: "В графике",
      completed: "Выполнен",
      archived: "Архив",
    } as Record<string, string>,
  },
  en: {
    title: "My Dashboard",
    subtitle: "Real-time traffic & orders",
    totalOrders: "Total Orders",
    newOrders: "New Orders",
    totalTraffic: "Total Traffic",
    adTraffic: "Ad Traffic",
    totalRevenue: "Estimates Total ($)",
    trafficChartTitle: "Traffic: Total vs Ads (7 days)",
    totalTrafficName: "Total Traffic",
    adTrafficName: "From Ads",
    adShareTitle: "Ad Traffic Share",
    adsLabel: "Ads",
    organicLabel: "Organic / Direct",
    weeklyOrdersTitle: "Orders by Day of Week",
    ordersCountName: "Orders",
    orderStatusesTitle: "Order Statuses",
    trafficTrendTitle: "Traffic Trend",
    trendTotal: "Total",
    trendAds: "Ads",
    recentOrdersTitle: "Recent Orders",
    allOrders: "All orders →",
    colName: "Name",
    colPhone: "Phone",
    colCityService: "City / Service",
    colStatus: "Status",
    colEstimate: "Estimate",
    locale: "en-US",
    days: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    statuses: {
      new: "New",
      estimate_sent: "Estimate",
      scheduled: "Scheduled",
      completed: "Completed",
      archived: "Archived",
    } as Record<string, string>,
  },
};

export default function AdminDashboard({
  leads,
  lang = "ru",
  onOpenLeads,
}: {
  leads: Lead[];
  lang?: "ru" | "en";
  onOpenLeads?: () => void;
}) {
  const t = COPY[lang];
  const [visits, setVisits] = useState<Visit[]>([]);

  useEffect(() => {
    supabase
      .from("site_visits")
      .select("id, is_ad, utm_source, created_at")
      .order("created_at", { ascending: false })
      .limit(5000)
      .then(({ data }) => {
        if (data) setVisits(data as Visit[]);
      });
  }, []);

  const stats = useMemo(() => {
    const totalOrders = leads.length;
    const newOrders = leads.filter((l) => l.status === "new").length;
    const totalTraffic = visits.length;
    const adTraffic = visits.filter((v) => v.is_ad).length;
    const totalRevenue = leads.reduce(
      (sum, l) => sum + (Number(l.estimate_amount) || 0),
      0
    );
    return { totalOrders, newOrders, totalTraffic, adTraffic, totalRevenue };
  }, [leads, visits]);

  const trafficChartData = useMemo(() => {
    const days: { dateKey: string; label: string; total: number; ads: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString(t.locale, { day: "2-digit", month: "short" });
      days.push({ dateKey: key, label, total: 0, ads: 0 });
    }
    for (const v of visits) {
      const key = v.created_at.slice(0, 10);
      const row = days.find((d) => d.dateKey === key);
      if (row) {
        row.total += 1;
        if (v.is_ad) row.ads += 1;
      }
    }
    return days;
  }, [visits, t.locale]);

  const weeklyOrdersData = useMemo(() => {
    const counts = [0, 0, 0, 0, 0, 0, 0];
    for (const l of leads) {
      const day = new Date(l.created_at).getDay();
      counts[day] += 1;
    }
    return [1, 2, 3, 4, 5, 6, 0].map((idx) => ({
      day: t.days[idx],
      orders: counts[idx],
    }));
  }, [leads, t.days]);

  const statusPieData = useMemo(() => {
    const map: Record<string, number> = {};
    for (const l of leads) {
      map[l.status] = (map[l.status] || 0) + 1;
    }
    return Object.entries(map).map(([status, value]) => ({
      name: t.statuses[status] || status,
      value,
      color: STATUS_COLORS[status] || "#F5B041",
    }));
  }, [leads, t.statuses]);

  const sourcesPieData = useMemo(() => {
    const ads = visits.filter((v) => v.is_ad).length;
    const organic = visits.length - ads;
    return [
      { name: t.adsLabel, value: ads, color: "#F5B041" },
      { name: t.organicLabel, value: organic, color: "#4B5563" },
    ];
  }, [visits, t.adsLabel, t.organicLabel]);

  return (
    <div className="bg-[#1F2227] text-gray-100 p-4 sm:p-6 rounded-sm space-y-5 font-sans">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight text-white">
          {t.title}
        </h1>
        <div className="text-xs font-mono text-gray-400">
          {t.subtitle}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-[#292D34] p-4 border border-white/5 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-gray-400">{t.totalOrders}</div>
            <div className="text-2xl font-bold mt-1">{stats.totalOrders}</div>
          </div>
          <ShoppingCart className="w-6 h-6 text-[#F5B041]" />
        </div>

        <div className="bg-[#292D34] p-4 border border-white/5 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-gray-400">{t.newOrders}</div>
            <div className="text-2xl font-bold mt-1">{stats.newOrders}</div>
          </div>
          <Plus className="w-6 h-6 text-[#F5B041]" />
        </div>

        <div className="bg-[#292D34] p-4 border border-white/5 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-gray-400">{t.totalTraffic}</div>
            <div className="text-2xl font-bold mt-1">{stats.totalTraffic}</div>
          </div>
          <Users className="w-6 h-6 text-[#F5B041]" />
        </div>

        <div className="bg-[#292D34] p-4 border border-white/5 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-gray-400">{t.adTraffic}</div>
            <div className="text-2xl font-bold mt-1 text-[#F5B041]">
              {stats.adTraffic}
            </div>
          </div>
          <Megaphone className="w-6 h-6 text-[#F5B041]" />
        </div>

        <div className="bg-[#292D34] p-4 border border-white/5 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-gray-400">{t.totalRevenue}</div>
            <div className="text-2xl font-bold mt-1">
              ${stats.totalRevenue.toLocaleString()}
            </div>
          </div>
          <DollarSign className="w-6 h-6 text-[#F5B041]" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 bg-[#292D34] p-5 border border-white/5">
          <div className="text-xs uppercase tracking-wider text-gray-400 mb-4">
            {t.trafficChartTitle}
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trafficChartData}>
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#9CA3AF" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#9CA3AF" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorAds" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F5B041" stopOpacity={0.65} />
                    <stop offset="95%" stopColor="#F5B041" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#3B4048" />
                <XAxis dataKey="label" stroke="#9CA3AF" fontSize={11} />
                <YAxis stroke="#9CA3AF" fontSize={11} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1F2227",
                    border: "1px solid #3B4048",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="total"
                  name={t.totalTrafficName}
                  stroke="#D1D5DB"
                  fill="url(#colorTotal)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="ads"
                  name={t.adTrafficName}
                  stroke="#F5B041"
                  fill="url(#colorAds)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 bg-[#292D34] p-5 border border-white/5 flex flex-col">
          <div className="text-xs uppercase tracking-wider text-gray-400 mb-4">
            {t.adShareTitle}
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={sourcesPieData}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={78}
                  stroke="none"
                >
                  {sourcesPieData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1F2227",
                    border: "1px solid #3B4048",
                    fontSize: "12px",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 text-xs text-gray-300 mt-2">
            {sourcesPieData.map((s) => (
              <div key={s.name} className="flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full inline-block"
                  style={{ backgroundColor: s.color }}
                />
                {s.name}: <b>{s.value}</b>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-[#292D34] p-5 border border-white/5">
          <div className="text-xs uppercase tracking-wider text-gray-400 mb-4">
            {t.weeklyOrdersTitle}
          </div>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyOrdersData}>
                <XAxis dataKey="day" stroke="#9CA3AF" fontSize={11} />
                <YAxis stroke="#9CA3AF" fontSize={11} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1F2227",
                    border: "1px solid #3B4048",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="orders" name={t.ordersCountName} fill="#4B5563" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#292D34] p-5 border border-white/5">
          <div className="text-xs uppercase tracking-wider text-gray-400 mb-4">
            {t.orderStatusesTitle}
          </div>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusPieData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={45}
                  outerRadius={72}
                  paddingAngle={3}
                  stroke="none"
                >
                  {statusPieData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1F2227",
                    border: "1px solid #3B4048",
                    fontSize: "12px",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 text-[11px] text-gray-300 mt-1">
            {statusPieData.map((s) => (
              <span key={s.name} className="flex items-center gap-1">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: s.color }}
                />
                {s.name}: {s.value}
              </span>
            ))}
          </div>
        </div>

        <div className="bg-[#292D34] p-5 border border-white/5">
          <div className="text-xs uppercase tracking-wider text-gray-400 mb-4">
            {t.trafficTrendTitle}
          </div>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trafficChartData}>
                <XAxis dataKey="label" stroke="#9CA3AF" fontSize={11} />
                <YAxis stroke="#9CA3AF" fontSize={11} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1F2227",
                    border: "1px solid #3B4048",
                    fontSize: "12px",
                  }}
                />
                <Line type="monotone" dataKey="total" name={t.trendTotal} stroke="#F5B041" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="ads" name={t.trendAds} stroke="#10B981" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-[#292D34] p-5 border border-white/5">
        <div className="flex items-center justify-between mb-4">
          <div className="text-xs uppercase tracking-wider text-gray-400">
            {t.recentOrdersTitle}
          </div>
          {onOpenLeads && (
            <button
              onClick={onOpenLeads}
              className="text-xs text-[#F5B041] hover:underline cursor-pointer"
            >
              {t.allOrders}
            </button>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="text-gray-400 border-b border-white/10 uppercase">
                <th className="py-2.5 pr-4">{t.colName}</th>
                <th className="py-2.5 pr-4">{t.colPhone}</th>
                <th className="py-2.5 pr-4">{t.colCityService}</th>
                <th className="py-2.5 pr-4">{t.colStatus}</th>
                <th className="py-2.5 text-right">{t.colEstimate}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {leads.slice(0, 8).map((l) => (
                <tr key={l.id} className="hover:bg-white/5">
                  <td className="py-2.5 pr-4 font-medium text-white">{l.name}</td>
                  <td className="py-2.5 pr-4 text-gray-300">{l.phone}</td>
                  <td className="py-2.5 pr-4 text-gray-400">
                    {l.city || "Tampa Bay"} {l.service ? `• ${l.service}` : ""}
                  </td>
                  <td className="py-2.5 pr-4">
                    <span
                      className="px-2 py-0.5 text-[10px] font-bold uppercase text-black rounded-sm"
                      style={{ backgroundColor: STATUS_COLORS[l.status] || "#F5B041" }}
                    >
                      {t.statuses[l.status] || l.status}
                    </span>
                  </td>
                  <td className="py-2.5 text-right text-gray-200">
                    {l.estimate_amount ? `$${l.estimate_amount}` : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
