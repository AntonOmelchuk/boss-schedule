import { UserRound } from "lucide-react";

import { LANGUAGES } from "./general";

// Publish one current digest so new visitors never have to dismiss old releases.
const currentAnnouncement = {
  id: "optional-cp-1-12-3",
  settings: true,
  copy: {
    [LANGUAGES.UA]: { heading: "Що нового", close: "Закрити" },
    [LANGUAGES.EN]: { heading: "What’s new", close: "Close" },
  },
  updates: [
    {
      id: "optional-cp",
      icon: UserRound,
      [LANGUAGES.UA]: {
        title: "Профіль без КП",
        description: "Якщо ви зараз не перебуваєте в КП, виберіть «Без КП» у налаштуваннях. Нікнейм зберігається.",
      },
      [LANGUAGES.EN]: {
        title: "Profile without a CP",
        description: "If you are not currently in a CP, choose No CP in Settings. Your nickname is preserved.",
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
