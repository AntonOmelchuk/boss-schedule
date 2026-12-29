import { parseUpdatePolicy, UPDATE_IDLE_MS, UPDATE_MIN_GAP_MS } from "../constants/appUpdates.js";
import { activateRelease, latestRelease } from "./release.js";

export const INITIAL_RELEASE_STATE = Object.freeze({ status: "idle", release: null });

export function canReloadAutomatically({ document, location, lastInteraction, now }) {
  // Only read-only routes are eligible. Loot, admin, schedule, marketplace,
  // authentication, onboarding and all future routes are manual-only.
  if (!/^\/(?:statistics(?:\/cp\/[^/]+)?\/?)?$/.test(location.pathname)) return false;
  if (document.hidden || now - lastInteraction < UPDATE_IDLE_MS) return false;
  if (document.querySelector('dialog[open], [aria-modal="true"], [data-update-block]')) return false;
  return !document.activeElement?.matches('input, textarea, select, [contenteditable]:not([contenteditable="false"])');
}

// A single controller lives for the lifetime of the app, independent of routing
// and settings drawer mounts. Policy changes do not reset its request throttle.
export function createReleaseController({
  current, notify, win = window, doc = document, nav = navigator,
  readRelease = latestRelease, activate = activateRelease, now = Date.now,
  reload = () => win.location.reload(),
}) {
  let state = INITIAL_RELEASE_STATE;
  let policy = null;
  let disposed = false;
  let busy = false;
  let lastCheck = -Infinity;
  let lastInteraction = -Infinity;
  let pollTimer;
  let retryTimer;
  let attempted;
  const attemptKey = "respawn-release-attempt";

  function publish(status, release = state.release) {
    if (disposed) return;
    state = { status, release };
    notify(state);
  }

  function alreadyAttempted(build) {
    const key = current + ":" + build;
    try {
      return attempted === key || win.sessionStorage.getItem(attemptKey) === key;
    } catch {
      return attempted === key;
    }
  }

  function rememberAttempt(build) {
    attempted = current + ":" + build;
    try { win.sessionStorage.setItem(attemptKey, attempted); } catch { /* storage may be blocked */ }
  }

  function safe() {
    return !disposed && policy?.enabled && nav.onLine &&
      canReloadAutomatically({ document: doc, location: win.location, lastInteraction, now: now() });
  }

  function stopRetry() {
    win.clearTimeout(retryTimer);
    retryTimer = undefined;
  }

  function defer() {
    stopRetry();
    if (!disposed && policy?.enabled && state.release && !alreadyAttempted(state.release.build) &&
        !doc.hidden && nav.onLine) {
      retryTimer = win.setTimeout(() => { void apply(false); }, 3000);
    }
  }

  async function apply(manual = false) {
    const release = state.release;
    if (!release || busy || disposed) return;
    if (!nav.onLine) {
      if (manual) publish("offline");
      return;
    }
    if (!manual && (!safe() || alreadyAttempted(release.build))) {
      defer();
      return;
    }
    stopRetry();
    busy = true;
    publish("updating");
    try {
      // Recheck safety when installation finishes, before SKIP_WAITING and reload.
      const allowed = () => !disposed && nav.onLine && (manual || safe());
      const activated = await activate(nav.serviceWorker, allowed);
      if (disposed) return;
      if (activated === false || !allowed()) {
        publish("available");
        defer();
        return;
      }
      rememberAttempt(release.build);
      reload();
    } catch {
      // Do not retry a failing activation in a tight loop. Manual remains available.
      rememberAttempt(release.build);
      publish("error");
    } finally {
      busy = false;
    }
  }

  async function check(manual = false) {
    if (disposed || busy) return;
    if (!manual && (!policy?.enabled || doc.hidden || !nav.onLine || now() - lastCheck < UPDATE_MIN_GAP_MS)) {
      return;
    }
    if (!nav.onLine) {
      publish("offline");
      return;
    }
    stopRetry();
    lastCheck = now();
    busy = true;
    publish("checking");
    try {
      const next = await readRelease();
      if (disposed) return;
      if (next.build === current) publish("current", null);
      else publish("available", next);
    } catch {
      publish("error");
      return;
    } finally {
      busy = false;
    }
    if (state.release) {
      if (manual) defer();
      else await apply(false);
    }
  }

  function wake() {
    if (doc.hidden || !nav.onLine) {
      stopRetry();
      return;
    }
    if (!policy?.enabled) return;
    if (now() - lastCheck >= UPDATE_MIN_GAP_MS) void check(false);
    else if (state.release) void apply(false);
  }

  function interaction() { lastInteraction = now(); }

  function setPolicy(value) {
    const next = value === null ? null : parseUpdatePolicy(value);
    if (next?.enabled === policy?.enabled && next?.intervalMinutes === policy?.intervalMinutes) return;
    policy = next;
    win.clearInterval(pollTimer);
    stopRetry();
    if (!policy?.enabled) return;
    // Only one tiny metadata request per configured interval, plus throttled wake-ups.
    pollTimer = win.setInterval(() => { void check(false); }, policy.intervalMinutes * 60000);
    wake();
  }

  doc.addEventListener("visibilitychange", wake);
  doc.addEventListener("pointerdown", interaction, true);
  doc.addEventListener("keydown", interaction, true);
  win.addEventListener("online", wake);
  win.addEventListener("offline", wake);
  win.addEventListener("pageshow", wake);
  win.addEventListener("focus", wake);
  return {
    check: () => check(true),
    update: () => apply(true),
    setPolicy,
    dispose() {
      disposed = true;
      stopRetry();
      win.clearInterval(pollTimer);
      doc.removeEventListener("visibilitychange", wake);
      doc.removeEventListener("pointerdown", interaction, true);
      doc.removeEventListener("keydown", interaction, true);
      win.removeEventListener("online", wake);
      win.removeEventListener("offline", wake);
      win.removeEventListener("pageshow", wake);
      win.removeEventListener("focus", wake);
    },
  };
}
