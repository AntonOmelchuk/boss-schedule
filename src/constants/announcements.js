import { Settings } from "lucide-react";

import { LANGUAGES } from "./general";

// Publish one current digest so new visitors never have to dismiss old releases.
const currentAnnouncement = {
  id: "public-settings-diagnostics-2026-12",
  settings: true,
  copy: {
    [LANGUAGES.UA]: { heading: "Що нового", close: "Закрити" },
    [LANGUAGES.EN]: { heading: "What’s new", close: "Close" },
  },
  updates: [
    {
      id: "app-diagnostics",
      icon: Settings,
      [LANGUAGES.UA]: {
        title: "Налаштування та діагностика",
        description:
          "Налаштування тепер доступні всім, навіть без входу. Прохання увімкнути «Ділитися діагностикою», " +
          "щоб я міг бачити, хто ще не оновився.",
      },
      [LANGUAGES.EN]: {
        title: "Settings and diagnostics",
        description:
          "Settings are now available to everyone, even without signing in. " +
          "Please enable Share app diagnostics so I can see " +
          "which participating users are still on older versions.",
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
