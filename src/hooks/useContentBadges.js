import { onValue, ref } from "firebase/database";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

import { BASE_URL } from "../constants/general";
import { db } from "../services/firebase";
import useAppStore from "../store/useAppStore";
import {
  BADGE_KINDS,
  BADGE_STORAGE_KEY,
  badgeKindForLocation,
  readSeenBadges,
  reconcileBadge,
} from "../utils/contentBadges";
import { siegeBadgeSnapshot } from "../utils/siegeBadge";

const REFRESH_MS = 5 * 60 * 1000;

export default function useContentBadges() {
  const { pathname, hash } = useLocation();
  const events = useAppStore((state) => state.events);
  const hasRespawnSnapshot = useAppStore((state) => state.hasRespawnSnapshot);
  const [counts, setCounts] = useState({ epic: 0, media: 0, marketplace: 0, siege: 0 });
  const [initialSeen] = useState(() => readSeenBadges());
  const seen = useRef(initialSeen);
  const latest = useRef({});

  const observe = useCallback((kind, snapshot) => {
    const viewing = document.visibilityState === "visible" && navigator.onLine &&
      badgeKindForLocation(window.location.pathname, window.location.hash) === kind;
    const result = reconcileBadge(kind, seen.current[kind], snapshot, viewing);
    if (!result) return;
    latest.current[kind] = snapshot;
    if (JSON.stringify(result.seen) !== JSON.stringify(seen.current[kind])) {
      seen.current[kind] = result.seen;
      try {
        localStorage.setItem(BADGE_STORAGE_KEY, JSON.stringify(seen.current));
      } catch {
        // Counts still work in this session with storage disabled.
      }
    }
    setCounts((current) => current[kind] === result.count ? current : { ...current, [kind]: result.count });
  }, []);

  const acknowledgeVisible = useCallback(() => {
    if (document.visibilityState !== "visible" || !navigator.onLine) return;
    const kind = badgeKindForLocation(window.location.pathname, window.location.hash);
    if (kind && latest.current[kind] !== undefined) observe(kind, latest.current[kind]);
  }, [observe]);

  useEffect(acknowledgeVisible, [pathname, hash, acknowledgeVisible]);

  useEffect(() => {
    if (!hasRespawnSnapshot) return;
    const refreshSiege = () => observe("siege", siegeBadgeSnapshot(events));
    refreshSiege();
    // Expire past occurrences even if Firebase has not updated their timestamps yet.
    const interval = setInterval(refreshSiege, 30000);
    window.addEventListener("focus", refreshSiege);
    document.addEventListener("visibilitychange", refreshSiege);
    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", refreshSiege);
      document.removeEventListener("visibilitychange", refreshSiege);
    };
  }, [events, hasRespawnSnapshot, observe]);

  useEffect(() => {
    let active = true;
    let stopMedia;
    let stopMarketplace;
    let request;
    let retryAt = 0;
    const ignoreError = () => {}; // An unavailable source is not an empty snapshot.

    async function fetchEpics() {
      if (!active || request || Date.now() < retryAt ||
        document.visibilityState !== "visible" || !navigator.onLine) return;
      request = new AbortController();
      const timeout = setTimeout(() => request?.abort(), 15000);
      retryAt = Date.now() + REFRESH_MS;
      try {
        const response = await fetch(`${BASE_URL}/api/epics/badge-count`, {
          cache: "no-store",
          signal: request.signal,
        });
        if (!response.ok) return;
        const result = await response.json();
        if (active && result.stale === false) observe("epic", result.total_farmed);
      } catch {
        // Keep previous counts until a successful fresh read.
      } finally {
        clearTimeout(timeout);
        request = null;
      }
    }

    function onResume() {
      acknowledgeVisible();
      fetchEpics();
    }

    // Let the main page start first. Existing page-level Firebase queries and the
    // badge subscriptions use the same public paths, never write permissions.
    const launch = setTimeout(() => {
      stopMedia = onValue(ref(db, "media/youtube"), (snapshot) => {
        if (!active) return;
        const ids = Object.entries(snapshot.val() || {})
          .filter(([, value]) => typeof value?.id === "string" && value.id)
          .map(([id]) => id);
        observe("media", ids);
      }, ignoreError);
      import("../pages/Marketplace/marketplaceService").then(({ subscribeToListings }) => {
        if (active) stopMarketplace = subscribeToListings(
          (listings) => active && observe("marketplace", listings.map(({ id }) => id)),
          ignoreError,
        );
      }).catch(ignoreError);
      fetchEpics();
    }, 1200);

    function syncStorage(event) {
      if (event.key !== BADGE_STORAGE_KEY || !event.newValue) return;
      seen.current = readSeenBadges(undefined, event.newValue);
      // Reflect another tab's acknowledgment without writing back an older
      // cached snapshot and causing a cross-tab storage event loop.
      setCounts((current) => {
        const next = { ...current };
        for (const kind of BADGE_KINDS) {
          const result = reconcileBadge(kind, seen.current[kind], latest.current[kind], false);
          if (result) next[kind] = result.count;
        }
        return next;
      });
    }

    const interval = setInterval(fetchEpics, REFRESH_MS);
    document.addEventListener("visibilitychange", onResume);
    window.addEventListener("online", onResume);
    window.addEventListener("focus", onResume);
    window.addEventListener("storage", syncStorage);
    return () => {
      active = false;
      clearTimeout(launch);
      clearInterval(interval);
      request?.abort();
      stopMedia?.();
      stopMarketplace?.();
      document.removeEventListener("visibilitychange", onResume);
      window.removeEventListener("online", onResume);
      window.removeEventListener("focus", onResume);
      window.removeEventListener("storage", syncStorage);
    };
  }, [acknowledgeVisible, observe]);

  return counts;
}
