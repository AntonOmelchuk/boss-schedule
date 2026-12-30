import { BASE_URL, LANGUAGES } from "../constants/general";
import useAppStore from "../store/useAppStore";
import { createPushAlertController } from "./pushAlertState";

const VAPID_PUBLIC_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY;

function supportsPush() {
  return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
}

function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(window.atob(base64), (char) => char.charCodeAt(0));
}

async function getRegistration() {
  const registration = await navigator.serviceWorker.getRegistration();
  if (!registration?.active) throw new Error("Service worker is not ready yet.");
  return registration;
}

async function requestState(path, subscription, extra = {}) {
  const { endpoint, keys } = subscription.toJSON();
  const abort = new AbortController();
  const timeout = setTimeout(() => abort.abort(), 15000);
  try {
    const response = await fetch(`${BASE_URL}/api/push/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ endpoint, keys, ...extra }),
      signal: abort.signal,
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(typeof error.detail === "string" ? error.detail : "Push state unavailable.");
    }
    const data = await response.json();
    if (!data.alerts || typeof data.alerts !== "object" || Array.isArray(data.alerts)) {
      throw new Error("Invalid push state response.");
    }
    return data.alerts;
  } finally {
    clearTimeout(timeout);
  }
}

// Read without any permission prompt/subscription creation, including on resume.
async function readAlerts() {
  if (!supportsPush() || Notification.permission !== "granted") return {};
  const subscription = await (await getRegistration()).pushManager.getSubscription();
  return subscription ? requestState("state", subscription) : {};
}

async function writeAlert({ eventId, alert, language = LANGUAGES.EN, discordId = null }) {
  if (!supportsPush()) throw new Error("Push notifications are not supported by this device.");
  if (alert && Notification.permission !== "granted") {
    // This call must remain in the direct user-gesture handler for iOS.
    if (await Notification.requestPermission() !== "granted") {
      throw new Error("Notification permission was denied.");
    }
  }
  const registration = await getRegistration();
  let subscription = await registration.pushManager.getSubscription();
  if (!subscription) {
    if (!alert) return {};
    if (!VAPID_PUBLIC_KEY) throw new Error("Push notifications are not configured.");
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
    });
  }
  return requestState("alert", subscription, {
    event_id: eventId,
    alert,
    lang: language,
    discord_id: discordId,
  });
}

const controller = createPushAlertController({
  read: readAlerts,
  write: writeAlert,
  apply: (alerts) => useAppStore.getState().setPushAlerts(alerts),
  setPending: (pending) => useAppStore.getState().setPushSyncPending(pending),
});

export const refreshPushAlerts = controller.refresh;
export const updatePushAlert = controller.update;
