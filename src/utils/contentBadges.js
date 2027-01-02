export const BADGE_STORAGE_KEY = "content-badges:v1";
export const BADGE_KINDS = ["epic", "media", "marketplace", "siege"];

const validIds = (value) => Array.isArray(value) && value.every((id) => typeof id === "string");
const validSiege = (value) => value !== null && typeof value === "object" && !Array.isArray(value) &&
  Object.values(value).every((entry) => Number.isSafeInteger(entry?.ts) && entry.ts > 0 && validIds(entry.ids));
const validTotal = (value) => Number.isSafeInteger(value) && value >= 0;

export function readSeenBadges(storage, value, key = BADGE_STORAGE_KEY) {
  try {
    const stored = JSON.parse(value ?? (storage ?? globalThis.localStorage).getItem(key));
    return {
      epic: validTotal(stored?.epic) ? stored.epic : null,
      media: validIds(stored?.media) ? stored.media : null,
      marketplace: validIds(stored?.marketplace) ? stored.marketplace : null,
      siege: validSiege(stored?.siege) ? stored.siege : null,
    };
  } catch {
    return { epic: null, media: null, marketplace: null, siege: null };
  }
}

// First successful snapshot is a baseline, not a notification for all historical items.
// A changed listing or refreshed publication keeps its same ID and is not a new listing.
export function reconcileBadge(kind, previousSeen, snapshot, viewing) {
  if (kind === "siege") {
    if (!validSiege(snapshot)) return null;
    const unreadEntries = [];
    let count = 0;
    const seen = Object.fromEntries(Object.entries(snapshot).map(([id, entry]) => {
      const previous = validSiege(previousSeen) && Object.hasOwn(previousSeen, id) ? previousSeen[id] : null;
      const active = [...new Set(entry.ids)];
      // A new occurrence starts silently: Firebase may still contain the prior siege's lists.
      const known = previous?.ts === entry.ts ? previous.ids : active;
      const unread = active.filter((name) => !known.includes(name));
      if (unread.length) unreadEntries.push([id, { ts: entry.ts, ids: unread }]);
      count += unread.length;
      return [id, { ts: entry.ts, ids: [...new Set(known)] }];
    }));
    return { seen, count, unread: Object.fromEntries(unreadEntries) };
  }
  if (kind === "epic") {
    if (!validTotal(snapshot)) return null;
    const seen = viewing || !validTotal(previousSeen) ? snapshot : Math.min(previousSeen, snapshot);
    return { seen, count: snapshot - seen };
  }
  if (!validIds(snapshot)) return null;
  const activeIds = [...new Set(snapshot)];
  const known = new Set(validIds(previousSeen) ? previousSeen : activeIds);
  const seen = viewing ? activeIds : [...known];
  const count = viewing ? 0 : activeIds.filter((id) => !known.has(id)).length;
  return { seen, count };
}

// Acknowledge only registrations actually displayed in the selected occurrence.
// A newer snapshot can arrive before the card/list subscription catches up.
export function acknowledgeCastle(previousSeen, snapshot, { id, ts, ids }, now = Date.now()) {
  if (!validSiege(snapshot) || !validIds(ids) || ts <= now || !Object.hasOwn(snapshot, id)) return null;
  const entry = snapshot[id];
  if (entry.ts !== ts) return null;
  const result = reconcileBadge("siege", previousSeen, snapshot, false);
  const displayed = new Set(ids);
  const viewed = entry.ids.filter((name) => displayed.has(name));
  const seen = {
    ...result.seen,
    [id]: { ts, ids: [...new Set([...result.seen[id].ids, ...viewed])] },
  };
  return reconcileBadge("siege", seen, snapshot, false);
}

export function badgeKindForLocation(pathname, hash) {
  if (pathname === "/statistics" && hash === "#epic") return "epic";
  if (pathname === "/media") return "media";
  if (pathname === "/alliance/marketplace") return "marketplace";
  return null;
}

export function badgeForNav(id, counts) {
  if (id === "statistics") return (counts.epic || 0) + (counts.siege || 0);
  if (id === "statistics_epic" || id === "epic") return counts.epic || 0;
  if (id === "statistics_castles" || id === "castles") return counts.siege || 0;
  if (id === "media" || id === "marketplace") return counts[id] || 0;
  return 0;
}
