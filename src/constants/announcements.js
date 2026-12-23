import { Swords } from "lucide-react";

import { LANGUAGES } from "./general";
import { NAV_ITEMS } from "./routes";

// Publish one current digest so new visitors never have to dismiss old releases.
const currentAnnouncement = {
  id: "clan-pvp-2026-12",
  navigationItem: NAV_ITEMS.RESPAWN,
  copy: {
    [LANGUAGES.UA]: { heading: "Що нового", close: "Закрити" },
    [LANGUAGES.EN]: { heading: "What’s new", close: "Close" },
  },
  updates: [
    {
      path: "/#clan-pvp",
      icon: Swords,
      [LANGUAGES.UA]: {
        title: "Clan PVP",
        description: "З понеділка по суботу, 19:00–20:00 UTC. Під час бою на сторінці «Респавн» "
          + "видно, скільки часу залишилося. Увімкніть фільтр «Кланові події», щоб побачити наступний регруп.",
      },
      [LANGUAGES.EN]: {
        title: "Clan PVP",
        description: "Monday through Saturday, 19:00–20:00 UTC. Respawn shows the time remaining "
          + "during the fight. Enable the Clan Events filter to see the next regroup.",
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
