import { fetchAllianceStats } from "./allianceStats.js";

const TTL = 5 * 60 * 1000;
const MAX_AGE = 24 * 60 * 60 * 1000;
const RETRY_DELAY = 30 * 1000;

function usable(kind, data) {
  const populated = (rows) => Array.isArray(rows) && rows.length > 0;
  if (kind === "epic") {
    const epics = data?.epicData;
    return populated(epics?.all_farmed_epics) && epics.summary && epics.epics_breakdown &&
      Array.isArray(epics.cp_distribution) && Array.isArray(epics.unassigned_loot);
  }
  return populated(data?.statsData?.pareto) && populated(data.timelineData?.timeline) && data.summaryData;
}

async function requestDashboard(baseUrl, kind, force) {
  const endpoint = kind === "epic" ? "epics" : "alliance-stats";
  const response = await fetch(`${baseUrl}/api/${endpoint}${force ? "?refresh=true" : ""}`, {
    cache: "no-store",
    signal: AbortSignal.timeout?.(30000),
  });
  if (kind === "points" && response.status === 404) {
    // During a rolling deploy a worker may still expose only the older endpoints.
    return { data: await fetchAllianceStats(baseUrl), updatedAt: Date.now(), stale: false };
  }
  if (!response.ok) throw new Error("Statistics temporarily unavailable");

  const { data, updated_at, stale } = await response.json();
  const values = kind === "epic" ? { epicData: data } : {
    statsData: data?.stats,
    timelineData: data?.timeline,
    summaryData: data?.summary,
  };
  return {
    data: values,
    updatedAt: updated_at ? updated_at * 1000 : Date.now(),
    stale: Boolean(stale),
  };
}

// Only public statistics go here. Avoid reading large snapshots while starting
// unrelated pages or writing them whenever a user changes a filter in Zustand.
export function createDashboard(baseUrl, kind) {
  const key = `alliance-stats:v1:${baseUrl}:${kind}`;
  let snapshot;
  let pending;
  let retryAt = 0;

  function current() {
    if (snapshot === undefined) {
      try {
        snapshot = JSON.parse(localStorage.getItem(key));
      } catch {
        snapshot = null;
      }
    }
    if (!usable(kind, snapshot?.data) || !Number.isFinite(snapshot.updatedAt) ||
      Date.now() - snapshot.updatedAt >= MAX_AGE || snapshot.updatedAt > Date.now() + TTL) {
      snapshot = null;
    }
    return snapshot;
  }

  function needsUpdate() {
    const cached = current();
    return Date.now() >= retryAt && (!cached || cached.stale || Date.now() - cached.updatedAt >= TTL);
  }

  function refresh(force = false) {
    if (pending) return pending;
    if (!force && !needsUpdate()) return Promise.resolve(current());

    pending = requestDashboard(baseUrl, kind, force).then((next) => {
      if (!usable(kind, next.data) || !Number.isFinite(next.updatedAt)) {
        throw new Error("Incomplete statistics");
      }
      // A slower worker can still have an older snapshot than this browser.
      if (current() && snapshot.updatedAt > next.updatedAt) {
        snapshot = { ...snapshot, stale: true };
      } else {
        snapshot = next;
      }
      retryAt = snapshot.stale ? Date.now() + RETRY_DELAY : 0;
      try {
        localStorage.setItem(key, JSON.stringify(snapshot));
      } catch {
        // A storage quota or privacy setting must not block live statistics.
      }
      return snapshot;
    }).catch(() => {
      retryAt = Date.now() + RETRY_DELAY;
      if (current()) snapshot = { ...snapshot, stale: true };
      return snapshot;
    }).finally(() => {
      pending = null;
    });
    return pending;
  }

  return { current, needsUpdate, refresh };
}
