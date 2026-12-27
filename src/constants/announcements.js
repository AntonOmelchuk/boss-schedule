import { CalendarDays, ChartNoAxesCombined, MousePointerClick, UserRound, Zap } from "lucide-react";

import { LANGUAGES } from "./general";
import { NAV_ITEMS } from "./routes";

// Publish one current digest so new visitors never have to dismiss old releases.
const currentAnnouncement = {
  id: "cp-analytics-comparison-release-1-12-3",
  navigationItem: NAV_ITEMS.STATISTICS,
  copy: {
    [LANGUAGES.UA]: { heading: "Аналітика та порівняння КП", close: "Закрити" },
    [LANGUAGES.EN]: { heading: "CP Analytics & Comparison", close: "Close" },
  },
  updates: [
    {
      id: "cp-details",
      path: "/statistics#points",
      icon: MousePointerClick,
      [LANGUAGES.UA]: {
        title: "Натисніть на назву КП!",
        description: "У DKP Points натисніть на назву будь-якої КП. Оберіть «Повна статистика», " +
          "щоб переглянути її відвідуваність, онлайн, статистику гравців та отриманий епік.",
      },
      [LANGUAGES.EN]: {
        title: "Click any CP name!",
        description: "In DKP Points, click on a CP name. Choose View full statistics to explore its attendance, " +
          "average online, member statistics and epic loot.",
      },
    },
    {
      id: "cp-comparison",
      path: "/statistics#compare",
      icon: ChartNoAxesCombined,
      [LANGUAGES.UA]: {
        title: "Порівняння КП",
        description: "Оберіть від 2 до 5 КП і порівнюйте їхні показники між собою.",
      },
      [LANGUAGES.EN]: {
        title: "CP Comparison",
        description: "Select 2–5 CPs and compare their performance side by side.",
      },
    },
    {
      id: "period-filters",
      path: "/statistics#points",
      icon: CalendarDays,
      [LANGUAGES.UA]: {
        title: "Фільтри за періодами",
        description: "Аналізуйте статистику за 7, 30, 90 днів або за весь час.",
      },
      [LANGUAGES.EN]: {
        title: "Period Filters",
        description: "Filter statistics by 7 days, 30 days, 90 days or all time.",
      },
    },
    {
      id: "optional-cp",
      icon: UserRound,
      [LANGUAGES.UA]: {
        title: "Профіль без КП",
        description: "Ви можете вибрати «Без КП» у налаштуваннях профілю, зберігши нікнейм.",
      },
      [LANGUAGES.EN]: {
        title: "No CP",
        description: "Choose No CP in profile settings without losing your nickname.",
      },
    },
    {
      id: "performance",
      icon: Zap,
      [LANGUAGES.UA]: {
        title: "Оптимізація швидкості",
        description: "Швидше завантаження статистики та покращений інтерфейс на мобільних пристроях.",
      },
      [LANGUAGES.EN]: {
        title: "Performance Improvements",
        description: "Faster statistics loading and an improved mobile experience.",
      },
    },
  ],
};

export function getUnseenAnnouncement() {
  try {
    if (
      window.localStorage.getItem(`announcement:${currentAnnouncement.id}`) ===
      "seen"
    )
      return;
  } catch {
    // The notice remains dismissible when storage is unavailable.
  }
  return currentAnnouncement;
}
