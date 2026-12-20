import { Compass, Shield } from "lucide-react";

import { LANGUAGES } from "./general";
import { NAV_ITEMS } from "./routes";

// Publish one current digest so new visitors never have to dismiss old releases.
const currentAnnouncement = {
  id: "clan-roster-loot-2026-12",
  navigationItem: NAV_ITEMS.ALLIANCE,
  copy: {
    [LANGUAGES.UA]: { heading: "Що нового", close: "Закрити" },
    [LANGUAGES.EN]: { heading: "What’s new", close: "Close" },
  },
  updates: [
    {
      path: "/alliance/clans",
      desktopOnly: true,
      icon: Shield,
      [LANGUAGES.UA]: {
        title: "Склад кланів",
        description: "Активні КП згруповано за кланами за даними таблиці альянсу. У картці клану видно лідера, "
          + "замки та клан-холи, якщо ці дані вказані.",
        mobileDescription: "У версії для ПК видно активні КП кожного клану, його лідера, замки та клан-холи.",
      },
      [LANGUAGES.EN]: {
        title: "Clan roster",
        description: "Active CPs are grouped by clan using the alliance spreadsheet. Each clan card shows "
          + "its leader, castles and clan halls when available.",
        mobileDescription: "On desktop, each clan card now lists active CPs, the leader, castles and clan halls.",
      },
    },
    {
      path: "/alliance/loot",
      icon: Compass,
      [LANGUAGES.UA]: {
        title: "Рандомайзер луту",
        description: "Якщо КП немає у списку, введіть її назву вручну. Це доступно й гостям. "
          + "КП бере участь лише в поточному розіграші.",
        mobileDescription: "Перед перемішуванням можна додати КП вручну навіть без входу. "
          + "Вона залишиться лише в поточному списку.",
      },
      [LANGUAGES.EN]: {
        title: "Loot Randomizer",
        description: "If a CP is missing from the list, enter its name manually. Guests can do this too. "
          + "The CP takes part in this draw only.",
        mobileDescription: "Anyone, including guests, can add a missing CP before shuffling. "
          + "The CP stays in the current list only.",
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
