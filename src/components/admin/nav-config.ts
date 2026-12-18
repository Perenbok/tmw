import {
  LayoutDashboard,
  Inbox,
  Wrench,
  FolderKanban,
  MessageSquareQuote,
  PanelsTopLeft,
  Image as ImageIcon,
  Settings,
  Users,
} from "lucide-react";

export type AdminTab =
  | "dashboard"
  | "leads"
  | "services"
  | "our-work"
  | "reviews"
  | "pages"
  | "media"
  | "settings"
  | "users";

export interface NavItem {
  id: AdminTab;
  label: string;
  icon: any;
  group: string;
}

export const ADMIN_NAV_GROUPS: { title: string; items: NavItem[] }[] = [
  {
    title: "Обзор",
    items: [
      { id: "dashboard", label: "Дашборд", icon: LayoutDashboard, group: "Обзор" },
    ],
  },
  {
    title: "Заявки и клиенты",
    items: [
      { id: "leads", label: "Входящие лиды", icon: Inbox, group: "Заявки и клиенты" },
    ],
  },
  {
    title: "Контент и каталог",
    items: [
      { id: "services", label: "Услуги (01–05)", icon: Wrench, group: "Контент и каталог" },
      { id: "our-work", label: "Our Work", icon: FolderKanban, group: "Контент и каталог" },
      { id: "reviews", label: "Отзывы клиентов", icon: MessageSquareQuote, group: "Контент и каталог" },
    ],
  },
  {
    title: "Страницы и медиа",
    items: [
      { id: "pages", label: "Блоки главной (Hero)", icon: PanelsTopLeft, group: "Страницы и медиа" },
      { id: "media", label: "Медиатека (media)", icon: ImageIcon, group: "Страницы и медиа" },
    ],
  },
  {
    title: "Настройки",
    items: [
      { id: "settings", label: "Контакты и SEO / GEO", icon: Settings, group: "Настройки" },
      { id: "users", label: "Пользователи", icon: Users, group: "Настройки" },
    ],
  },
];

export const ALL_NAV_ITEMS: NavItem[] = ADMIN_NAV_GROUPS.flatMap((g) => g.items);
