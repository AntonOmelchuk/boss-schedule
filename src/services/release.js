// The published metadata is excluded from Workbox's precache. A release can
// have the same package version as the previous one (e.g. a small hotfix).
export async function latestRelease() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch("/version.json", {
      cache: "no-store",
      signal: controller.signal,
    });
    if (!response.ok) throw new Error("Cannot read release");
    const { build, version } = await response.json();
    if (typeof build !== "string" || !build || typeof version !== "string" || !version) {
      throw new Error("Invalid release");
    }
    return { build, version };
  } finally {
    clearTimeout(timeout);
  }
}

// Only the tab which requested the update should reload. Other tabs may have
// unsaved work, so never attach a global reload handler to controllerchange.
export async function activateRelease(container, allowed = () => true) {
  const registration = await container?.getRegistration();
  if (!allowed()) return false;
  if (!registration) return true;
  if (!registration.waiting) await registration.update();
  if (!allowed()) return false;
  const worker = registration.waiting || registration.installing;
  if (!worker) return true; // Already activated in another tab.

  return await new Promise((resolve, reject) => {
    const timer = setTimeout(() => finish(false), 20000);
    function finish(ok, deferred = false) {
      clearTimeout(timer);
      worker.removeEventListener("statechange", checkState);
      if (deferred) resolve(false);
      else if (ok) resolve(true);
      else reject(new Error("Service worker update failed"));
    }
    function checkState() {
      if (worker.state === "installed") {
        if (!allowed()) return finish(false, true);
        worker.postMessage({ type: "SKIP_WAITING" });
      }
      if (worker.state === "activated") finish(true);
      if (worker.state === "redundant") finish(false);
    }
    worker.addEventListener("statechange", checkState);
    checkState();
  });
}
