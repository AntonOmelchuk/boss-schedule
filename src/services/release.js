// The published metadata is excluded from Workbox's precache. A release can
// have the same package version as the previous one (e.g. a small hotfix).
export async function latestRelease() {
  const response = await fetch("/version.json", {
    cache: "no-store",
    signal: AbortSignal.timeout?.(10000),
  });
  if (!response.ok) throw new Error("Cannot read release");
  const { build, version } = await response.json();
  if (typeof build !== "string" || !build || typeof version !== "string" || !version) {
    throw new Error("Invalid release");
  }
  return { build, version };
}

export function watchReleases(current, notify) {
  let checking = false;
  let disposed = false;
  let lastCheck = 0;
  let announced;
  async function check() {
    if (checking || document.hidden || !navigator.onLine || Date.now() - lastCheck < 60000) return;
    checking = true;
    try {
      const next = await latestRelease();
      if (disposed) return;
      lastCheck = Date.now();
      if (next.build === current) {
        if (announced) notify(null);
        announced = undefined;
      } else if (announced !== next.build) {
        announced = next.build;
        notify(next);
      }
    } catch {
      // Offline, timeout or a deployment in progress. Keep the current app usable.
    } finally {
      checking = false;
    }
  }

  check();
  document.addEventListener("visibilitychange", check);
  window.addEventListener("online", check);
  const timer = setInterval(check, 30 * 60000);
  return () => {
    disposed = true;
    clearInterval(timer);
    document.removeEventListener("visibilitychange", check);
    window.removeEventListener("online", check);
  };
}

// Only the tab which requested the update should reload. Other tabs may have
// unsaved work, so never attach a global reload handler to controllerchange.
export async function activateRelease(container) {
  const registration = await container?.getRegistration();
  if (!registration) return;
  if (!registration.waiting) await registration.update();
  const worker = registration.waiting || registration.installing;
  if (!worker) return; // Already activated in another tab.

  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => finish(false), 20000);
    function finish(ok) {
      clearTimeout(timer);
      worker.removeEventListener("statechange", checkState);
      if (ok) resolve();
      else reject(new Error("Service worker update failed"));
    }
    function checkState() {
      if (worker.state === "installed") worker.postMessage({ type: "SKIP_WAITING" });
      if (worker.state === "activated") finish(true);
      if (worker.state === "redundant") finish(false);
    }
    worker.addEventListener("statechange", checkState);
    checkState();
  });
}
