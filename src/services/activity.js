// No account, installation ID, precise device model or browser version.
export function launchDetails({ userAgent, maxTouchPoints }, displayMode) {
  const mobile = /iPad|iPhone|iPod|Android/.test(userAgent) ||
    (/Macintosh/.test(userAgent) && maxTouchPoints > 1);
  const pwa = ["standalone", "twa", "minimal-ui", "window-controls-overlay"].includes(displayMode);
  return { mobile, mode: pwa ? "pwa" : "browser" };
}

export function watchLaunch(send) {
  let sent = false;
  function stop() {
    document.removeEventListener("visibilitychange", check);
    window.removeEventListener("online", check);
  }
  function check() {
    if (sent || document.hidden || !navigator.onLine) return;
    sent = true;
    stop();
    // A lost response may still have incremented the counter. Never retry.
    send().catch(() => {});
  }
  document.addEventListener("visibilitychange", check);
  window.addEventListener("online", check);
  check();
  return stop;
}

export function matchesLaunch(row, build, filter) {
  switch (filter) {
  case "latest": return build && row.build === build;
  case "outdated": return build && row.build !== build;
  case "browser":
  case "pwa": return row.mobile && row.mode === filter;
  case "desktop": return !row.mobile;
  default: return true;
  }
}

export function summarizeActivity({ launches }, build) {
  const counts = { total: 0, latest: 0, outdated: 0, pwa: 0, browser: 0, desktop: 0 };
  for (const row of launches) {
    counts.total += row.count;
    counts[row.mobile ? row.mode : "desktop"] += row.count;
    if (build) counts[row.build === build ? "latest" : "outdated"] += row.count;
  }
  return counts;
}
