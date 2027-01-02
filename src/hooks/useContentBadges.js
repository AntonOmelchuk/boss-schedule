import { onValue, ref } from "firebase/database";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

import { BASE_URL } from "../constants/general";
import { db } from "../services/firebase";
import useAppStore from "../store/useAppStore";
import {
  badgePreferenceEnabled,
  badgeStorageKey,
  contentBadgePreference,
} from "../utils/contentBadgePreference";
import {
  acknowledgeCastle,
  BADGE_KINDS,
  badgeKindForLocation,
  readSeenBadges,
  reconcileBadge,
} from "../utils/contentBadges";
import { siegeBadgeSnapshot } from "../utils/siegeBadge";
import useContentBadgePreference from "./useContentBadgePreference";

const REFRESH_MS = 5 * 60 * 1000;

function emptyBadgeState(preference) {
  return {
    preference,
    counts: { epic: 0, media: 0, marketplace: 0, siege: 0 },
    siegeUnread: {},
  };
}

export default function useContentBadges() {
  const { pathname, hash } = useLocation();
  const events = useAppStore((state) => state.events);
  const hasRespawnSnapshot = useAppStore((state) => state.hasRespawnSnapshot);
  const preference = useContentBadgePreference();
  const enabled = badgePreferenceEnabled(preference);
  const storageKey = badgeStorageKey(preference);
  const [state, setState] = useState(() => emptyBadgeState(preference));
  const seen = useRef(null);
  const latest = useRef({});

  // Discard previous snapshots on both toggle transitions, including across tabs.
  // The new enabled generation starts from the first successful source snapshots.
  useEffect(() => {
    seen.current = readSeenBadges(undefined, undefined, storageKey);
    latest.current = {};
    setState(emptyBadgeState(preference));
  }, [preference, storageKey]);

  const isTracking = useCallback(() => enabled && contentBadgePreference.getSnapshot() === preference,
    [enabled, preference]);

  const applyResult = useCallback((kind, result) => {
    if (!isTracking() || !result) return;
    if (JSON.stringify(result.seen) !== JSON.stringify(seen.current[kind])) {
      seen.current[kind] = result.seen;
      try {
        localStorage.setItem(storageKey, JSON.stringify(seen.current));
      } catch {
        // Counts still work in this session with storage disabled.
      }
    }
    setState((current) => {
      const counts = current.counts[kind] === result.count
        ? current.counts : { ...current.counts, [kind]: result.count };
      const siegeUnread = kind === "siege" ? result.unread : current.siegeUnread;
      return counts === current.counts && JSON.stringify(siegeUnread) === JSON.stringify(current.siegeUnread)
        ? current : { preference, counts, siegeUnread };
    });
  }, [isTracking, preference, storageKey]);

  const observe = useCallback((kind, snapshot) => {
    if (!isTracking()) return;
    const viewing = document.visibilityState === "visible" && navigator.onLine &&
      badgeKindForLocation(window.location.pathname, window.location.hash) === kind;
    const result = reconcileBadge(kind, seen.current[kind], snapshot, viewing);
    if (!result) return;
    latest.current[kind] = snapshot;
    applyResult(kind, result);
  }, [applyResult, isTracking]);

  const acknowledgeSiege = useCallback((castle) => {
    if (!isTracking() || document.visibilityState !== "visible" || !navigator.onLine ||
      window.location.pathname !== "/statistics" || window.location.hash !== "#castles") return;
    const result = acknowledgeCastle(seen.current.siege, latest.current.siege, castle);
    applyResult("siege", result);
  }, [applyResult, isTracking]);

  const acknowledgeVisible = useCallback(() => {
    if (!isTracking() || document.visibilityState !== "visible" || !navigator.onLine) return;
    const kind = badgeKindForLocation(window.location.pathname, window.location.hash);
    if (kind && latest.current[kind] !== undefined) observe(kind, latest.current[kind]);
  }, [isTracking, observe]);

  useEffect(acknowledgeVisible, [pathname, hash, acknowledgeVisible]);

  useEffect(() => {
    if (!enabled || !hasRespawnSnapshot) return;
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
  }, [enabled, events, hasRespawnSnapshot, observe]);

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    let stopMedia;
    let stopMarketplace;
    let request;
    let retryAt = 0;
    const ignoreError = () => {}; // An unavailable source is not an empty snapshot.

    async function fetchEpics() {
      if (!active || !isTracking() || request || Date.now() < retryAt ||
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
      if (!isTracking()) return;
      stopMedia = onValue(ref(db, "media/youtube"), (snapshot) => {
        if (!active) return;
        const ids = Object.entries(snapshot.val() || {})
          .filter(([, value]) => typeof value?.id === "string" && value.id)
          .map(([id]) => id);
        observe("media", ids);
      }, ignoreError);
      import("../pages/Marketplace/marketplaceService").then(({ subscribeToListings }) => {
        if (active && isTracking()) stopMarketplace = subscribeToListings(
          (listings) => active && observe("marketplace", listings.map(({ id }) => id)),
          ignoreError,
        );
      }).catch(ignoreError);
      fetchEpics();
    }, 1200);

    function syncStorage(event) {
      if (!isTracking() || event.key !== storageKey || !event.newValue) return;
      seen.current = readSeenBadges(undefined, event.newValue, storageKey);
      // Reflect another tab's acknowledgment without writing back an older
      // cached snapshot and causing a cross-tab storage event loop.
      setState((current) => {
        const counts = { ...current.counts };
        let siegeUnread = current.siegeUnread;
        for (const kind of BADGE_KINDS) {
          const result = reconcileBadge(kind, seen.current[kind], latest.current[kind], false);
          if (result) {
            counts[kind] = result.count;
            if (kind === "siege") siegeUnread = result.unread;
          }
        }
        return { preference, counts, siegeUnread };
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
  }, [acknowledgeVisible, enabled, isTracking, observe, preference, storageKey]);

  // Suppress all counts and siege highlights immediately, before effects clean up.
  const visibleState = enabled && state.preference === preference ? state : emptyBadgeState(preference);
  return { ...visibleState, acknowledgeSiege };
}
