const INTERVAL = 15 * 60000;

export function clientDetails({ userAgent, maxTouchPoints }, displayMode) {
  let platform = "Other";
  if (/iPad|iPhone|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1)) {
    platform = "iOS";
  } else if (/Android/.test(userAgent)) platform = "Android";
  else if (/Windows/.test(userAgent)) platform = "Windows";
  else if (/Macintosh|Mac OS X/.test(userAgent)) platform = "macOS";
  else if (/Linux/.test(userAgent)) platform = "Linux";

  let browser = "Other";
  if (/Edg(?:e|A|iOS)?\//.test(userAgent)) browser = "Edge";
  else if (/Firefox|FxiOS/.test(userAgent)) browser = "Firefox";
  else if (/Chrome|CriOS/.test(userAgent)) browser = "Chrome";
  else if (/Safari/.test(userAgent)) browser = "Safari";

  // Fullscreen alone can just be a browser tab playing a video.
  const pwa = ["standalone", "twa", "minimal-ui", "window-controls-overlay"].includes(displayMode);
  return { platform, browser, mode: pwa ? "pwa" : "browser" };
}

export function watchActivity(send) {
  let pending = false;
  let next = 0;
  async function check() {
    if (document.hidden || !navigator.onLine || pending || Date.now() < next) return;
    pending = true;
    try {
      await send();
      next = Date.now() + INTERVAL;
    } catch {
      // A diagnostics failure should never block a login or a page load.
      next = Date.now() + 60000;
    } finally {
      pending = false;
    }
  }
  const startup = setTimeout(check, 1000);
  const timer = setInterval(check, 60000);
  document.addEventListener("visibilitychange", check);
  window.addEventListener("online", check);
  return () => {
    clearTimeout(startup);
    clearInterval(timer);
    document.removeEventListener("visibilitychange", check);
    window.removeEventListener("online", check);
  };
}

export function summarizeActivity({ members, guests }, build) {
  const counts = { total: 0, guests: 0, latest: 0, outdated: 0, pwa: 0, browser: 0, desktop: 0 };
  for (const row of [...members, ...guests]) {
    const n = row.count ?? 1;
    counts.total += n;
    counts.guests += row.count ?? 0;
    counts[row.mobile ? row.mode : "desktop"] += n;
    if (build) counts[row.build === build ? "latest" : "outdated"] += n;
  }
  return counts;
}

export function filterMembers(rows, build, filter, search) {
  const needle = search.trim().toLowerCase();
  return rows.filter((row) => {
    if (!row.nickname.toLowerCase().includes(needle)) return false;
    switch (filter) {
    case "latest": return build && row.build === build;
    case "outdated": return build && row.build !== build;
    case "browser":
    case "pwa": return row.mobile && row.mode === filter;
    case "desktop": return !row.mobile;
    default: return true;
    }
  });
}
