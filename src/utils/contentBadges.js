export const BADGE_STORAGE_KEY = "content-badges:v1";
export const BADGE_KINDS = ["epic", "media", "marketplace"];

const validIds = (value) => Array.isArray(value) && value.every((id) => typeof id === "string");
const validTotal = (value) => Number.isSafeInteger(value) && value >= 0;

export function readSeenBadges(storage, value) {
  try {
    const stored = JSON.parse(value ?? (storage ?? globalThis.localStorage).getItem(BADGE_STORAGE_KEY));
    return {
      epic: validTotal(stored?.epic) ? stored.epic : null,
      media: validIds(stored?.media) ? stored.media : null,
      marketplace: validIds(stored?.marketplace) ? stored.marketplace : null,
    };
  } catch {
    return { epic: null, media: null, marketplace: null };
  }
}

// First successful snapshot is a baseline, not a notification for all historical items.
// A changed listing or refreshed publication keeps its same ID and is not a new listing.
export function reconcileBadge(kind, previousSeen, snapshot, viewing) {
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

export function badgeKindForLocation(pathname, hash) {
  if (pathname === "/statistics" && hash === "#epic") return "epic";
  if (pathname === "/media") return "media";
  if (pathname === "/alliance/marketplace") return "marketplace";
  return null;
}

export function badgeForNav(id, counts) {
  if (id === "statistics" || id === "statistics_epic" || id === "epic") return counts.epic || 0;
  if (id === "media" || id === "marketplace") return counts[id] || 0;
  return 0;
}
