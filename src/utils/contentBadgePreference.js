import { BADGE_STORAGE_KEY } from "./contentBadges.js";

export const BADGE_PREFERENCE_KEY = "content-badges:preference:v1";
export const DEFAULT_BADGE_PREFERENCE = "on";

export function badgePreferenceEnabled(preference) {
  return preference !== "off";
}

// Each re-enable starts a new baseline, even if another tab missed the off state.
// Keep the original baseline key for existing users until they change the setting.
export function badgeStorageKey(preference) {
  return preference === DEFAULT_BADGE_PREFERENCE ? BADGE_STORAGE_KEY : `${BADGE_STORAGE_KEY}:${preference}`;
}

export function createBadgePreferenceStore(
  getStorage = () => globalThis.localStorage,
  eventTarget = globalThis.window,
) {
  let memory = DEFAULT_BADGE_PREFERENCE;
  let memoryOnly = false;
  const listeners = new Set();

  function getSnapshot() {
    if (!memoryOnly) {
      try {
        const value = getStorage().getItem(BADGE_PREFERENCE_KEY);
        memory = value === "off" || /^on:[\w-]+$/.test(value) ? value : DEFAULT_BADGE_PREFERENCE;
      } catch {
        // The current session still works without browser storage.
      }
    }
    return memory;
  }

  function subscribe(listener) {
    listeners.add(listener);
    function onStorage(event) {
      if (event.key !== BADGE_PREFERENCE_KEY && event.key !== null) return;
      memoryOnly = false;
      listener();
    }
    eventTarget?.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      eventTarget?.removeEventListener("storage", onStorage);
    };
  }

  function setEnabled(enabled) {
    const previous = getSnapshot();
    if (badgePreferenceEnabled(previous) === enabled) return;

    memory = enabled ? `on:${Date.now()}-${Math.random().toString(36).slice(2)}` : "off";
    try {
      getStorage().setItem(BADGE_PREFERENCE_KEY, memory);
      memoryOnly = false;
    } catch {
      memoryOnly = true;
    }
    if (badgePreferenceEnabled(previous)) {
      try {
        getStorage().removeItem(badgeStorageKey(previous));
      } catch {
        // The next generation uses a different key regardless.
      }
    }
    listeners.forEach((listener) => listener());
  }

  return { getSnapshot, subscribe, setEnabled };
}

export const contentBadgePreference = createBadgePreferenceStore();
