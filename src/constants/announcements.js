import { ChartNoAxesCombined, UsersRound } from "lucide-react";

import { LANGUAGES } from "./general";
import { NAV_ITEMS } from "./routes";

// Publish one current digest so new visitors never have to dismiss old releases.
const currentAnnouncement = {
  id: "cp-statistics-1-12",
  navigationItem: NAV_ITEMS.STATISTICS,
  copy: {
    [LANGUAGES.UA]: { heading: "Що нового", close: "Закрити" },
    [LANGUAGES.EN]: { heading: "What’s new", close: "Close" },
  },
  updates: [
    {
      path: "/statistics#points",
      icon: UsersRound,
      [LANGUAGES.UA]: {
        title: "Статистика КП",
        description: "Натисніть назву КП у рейтингу DKP, щоб переглянути онлайн, відвідуваність, " +
          "серії участі гравців та отриманий епік. Для епіку можна вибрати окремий період.",
      },
      [LANGUAGES.EN]: {
        title: "CP Details",
        description: "Select a CP in the DKP rankings to see average online, attendance, member streaks " +
          "and epic loot. Loot has its own date filter.",
      },
    },
    {
      path: "/statistics#compare",
      icon: ChartNoAxesCombined,
      [LANGUAGES.UA]: {
        title: "Порівняння КП",
        description: "Порівнюйте 2–5 КП за 7, 30, 90 днів або за весь час. " +
          "Посилання зберігає вибрані КП й період.",
      },
      [LANGUAGES.EN]: {
        title: "CP Comparison",
        description: "Compare 2–5 CPs over 7, 30 or 90 days, or all time. Share a link to the same CPs and period.",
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
