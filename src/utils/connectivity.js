// Listen to the platform's connectivity signal. An API 502 is not an offline event.
export function subscribeConnectivity(onChange, target = window, page = document) {
  const events = ["online", "offline", "focus", "pageshow"];
  for (const event of events) target.addEventListener(event, onChange);
  page.addEventListener("visibilitychange", onChange);
  return () => {
    for (const event of events) target.removeEventListener(event, onChange);
    page.removeEventListener("visibilitychange", onChange);
  };
}

export function getOnlineSnapshot() {
  return typeof navigator === "undefined" || navigator.onLine !== false;
}
