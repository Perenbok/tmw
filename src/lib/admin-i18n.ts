export type AdminLang = "ru" | "en";

export const ADMIN_DICT = {
  ru: {
    // Nav groups
    groupOverview: "Обзор",
    groupLeads: "Заявки и клиенты",
    groupCatalog: "Контент и каталог",
    groupPages: "Страницы и медиа",
    groupSettings: "Настройки",
    // Nav items
    navDashboard: "Дашборд",
    navLeads: "Входящие лиды",
    navServices: "Услуги (01–05)",
    navProjects: "Портфолио / Field Log",
    navReviews: "Отзывы клиентов",
    navPages: "Блоки главной (Hero)",
    navMedia: "Медиатека (media)",
    navSettings: "Контакты и SEO / GEO",
    navUsers: "Пользователи",
    // Header & shell
    search: "Поиск",
    site: "Сайт",
    saveChanges: "Сохранить изменения",
    logout: "Выйти",
    collapseSidebar: "Свернуть сайдбар",
    toggleTheme: "Переключить тему",
    loadingCms: "ЗАГРУЗКА TMW CMS...",
    syncing: "Синхронизация с Supabase...",
    // Login
    loginTitle: "ВХОД В CMS",
    loginBtn: "ВОЙТИ →",
    // Confirm modal
    confirmTitle: "Подтверждение сохранения",
    confirmQuestion: "Вы точно хотите внести новые изменения?",
    yes: "Да",
    no: "Нет",
    // Dashboard
    newLeads: "Новые заявки",
    urgentLeads: "Срочные (Emergency)",
    recentLeads: "Последние заявки",
    client: "Клиент",
    phone: "Телефон",
    service: "Услуга",
    status: "Статус",
  },
  en: {
    // Nav groups
    groupOverview: "Overview",
    groupLeads: "Leads & Clients",
    groupCatalog: "Content & Catalog",
    groupPages: "Pages & Media",
    groupSettings: "Settings",
    // Nav items
    navDashboard: "Dashboard",
    navLeads: "Incoming Leads",
    navServices: "Services (01–05)",
    navProjects: "Portfolio / Field Log",
    navReviews: "Client Reviews",
    navPages: "Hero Blocks",
    navMedia: "Media Library (media)",
    navSettings: "Contacts & SEO / GEO",
    navUsers: "Users",
    // Header & shell
    search: "Search",
    site: "Site",
    saveChanges: "Save Changes",
    logout: "Logout",
    collapseSidebar: "Collapse sidebar",
    toggleTheme: "Toggle theme",
    loadingCms: "LOADING TMW CMS...",
    syncing: "Syncing with Supabase...",
    // Login
    loginTitle: "SIGN IN TO CMS",
    loginBtn: "LOGIN →",
    // Confirm modal
    confirmTitle: "Confirm Save",
    confirmQuestion: "Are you sure you want to save these new changes?",
    yes: "Yes",
    no: "No",
    // Dashboard
    newLeads: "New Leads",
    urgentLeads: "Active Emergency",
    recentLeads: "Recent Leads",
    client: "Client",
    phone: "Phone",
    service: "Service",
    status: "Status",
  },
} as const;

export function getNavLabel(id: string, lang: AdminLang, fallback: string): string {
  const map: Record<string, keyof typeof ADMIN_DICT.ru> = {
    dashboard: "navDashboard",
    leads: "navLeads",
    services: "navServices",
    projects: "navProjects",
    reviews: "navReviews",
    pages: "navPages",
    media: "navMedia",
    settings: "navSettings",
    users: "navUsers",
  };
  const key = map[id];
  return key ? ADMIN_DICT[lang][key] : fallback;
}

export function getGroupLabel(title: string, lang: AdminLang): string {
  const map: Record<string, keyof typeof ADMIN_DICT.ru> = {
    "Обзор": "groupOverview",
    "Заявки и клиенты": "groupLeads",
    "Контент и каталог": "groupCatalog",
    "Страницы и медиа": "groupPages",
    "Страницы сайта": "groupPages",
    "Настройки": "groupSettings",
  };
  const key = map[title];
  return key ? ADMIN_DICT[lang][key] : title;
}
