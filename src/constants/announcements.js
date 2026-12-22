import { Castle, Landmark } from "lucide-react";

import { LANGUAGES } from "./general";
import { NAV_ITEMS } from "./routes";

// Publish one current digest so new visitors never have to dismiss old releases.
const currentAnnouncement = {
  id: "territory-statistics-2026-12",
  navigationItem: NAV_ITEMS.STATISTICS,
  copy: {
    [LANGUAGES.UA]: { heading: "Що нового", close: "Закрити" },
    [LANGUAGES.EN]: { heading: "What’s new", close: "Close" },
  },
  updates: [
    {
      path: "/statistics#castles",
      icon: Castle,
      [LANGUAGES.UA]: {
        title: "Замки",
        description: "У статистиці видно, скільки замків контролює кожна сторона. "
          + "Натисніть на сегмент шкали, щоб побачити лише її замки.",
      },
      [LANGUAGES.EN]: {
        title: "Castles",
        description: "See how many castles each side controls. Select a section of the bar "
          + "to show only the castles held by that side.",
      },
    },
    {
      path: "/statistics#clan-halls",
      icon: Landmark,
      [LANGUAGES.UA]: {
        title: "Клан-холи",
        description: "На картках клан-холів і замків вказано клан-власник, його лідера й дату "
          + "наступної облоги. Час показано у вашому часовому поясі.",
      },
      [LANGUAGES.EN]: {
        title: "Clan Halls",
        description: "Each clan hall and castle card shows the owning clan, its leader and the next "
          + "siege in your local time.",
      },
    },
  ],
};

export function getUnseenAnnouncement() {
  try {
    if (window.localStorage.getItem(`announcement:${currentAnnouncement.id}`) === "seen") return;
  } catch {
    // The notice remains dismissible when storage is unavailable.
  }
  return currentAnnouncement;
}
