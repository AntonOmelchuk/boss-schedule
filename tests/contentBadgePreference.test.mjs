import assert from "node:assert/strict";
import test from "node:test";

import {
  BADGE_PREFERENCE_KEY,
  badgePreferenceEnabled,
  badgeStorageKey,
  createBadgePreferenceStore,
} from "../src/utils/contentBadgePreference.js";
import { BADGE_STORAGE_KEY, readSeenBadges, reconcileBadge } from "../src/utils/contentBadges.js";

function fixture() {
  const data = new Map();
  const storage = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: (key) => data.delete(key),
  };
  const events = new EventTarget();
  const store = createBadgePreferenceStore(() => storage, events);
  function storageEvent(key) {
    events.dispatchEvent(Object.assign(new Event("storage"), { key }));
  }
  return { storage, store, events, storageEvent };
}

test("existing users stay enabled and retain their original baseline until opting out", () => {
  const { storage, store } = fixture();
  const original = { epic: 12, media: ["old"], marketplace: ["first"], siege: { Aden: { ts: 2000, ids: ["a"] } } };
  storage.setItem(BADGE_STORAGE_KEY, JSON.stringify(original));
  assert.equal(badgePreferenceEnabled(store.getSnapshot()), true);
  assert.equal(badgeStorageKey(store.getSnapshot()), BADGE_STORAGE_KEY);
  store.setEnabled(true);
  assert.deepEqual(readSeenBadges(storage), original);
  store.setEnabled(false);
  assert.equal(badgePreferenceEnabled(store.getSnapshot()), false);
  assert.equal(storage.getItem(BADGE_STORAGE_KEY), null);
  const reloaded = createBadgePreferenceStore(() => storage);
  assert.equal(badgePreferenceEnabled(reloaded.getSnapshot()), false);
});

test("reenabling never resurrects unseen history and fresh changes count in all four sources", () => {
  const { storage, store } = fixture();
  store.setEnabled(false);
  store.setEnabled(true);
  const key = badgeStorageKey(store.getSnapshot());
  assert.notEqual(key, BADGE_STORAGE_KEY);
  const seen = readSeenBadges(storage, undefined, key);
  // Simulate old counts written by an old tab while notifications were disabled.
  storage.setItem(BADGE_STORAGE_KEY, JSON.stringify({ epic: 1, media: ["old"] }));
  const sources = {
    epic: [20, 21],
    media: [["a", "b"], ["a", "b", "c"]],
    marketplace: [["a", "b"], ["a", "b", "c"]],
    siege: [
      { Aden: { ts: 3000, ids: ["a", "b"] } },
      { Aden: { ts: 3000, ids: ["a", "b", "c"] } },
    ],
  };
  const baselines = {};
  for (const [kind, [first, second]] of Object.entries(sources)) {
    const initial = reconcileBadge(kind, seen[kind], first, false);
    assert.equal(initial.count, 0, kind);
    assert.equal(reconcileBadge(kind, initial.seen, second, false).count, 1, kind);
    baselines[kind] = initial.seen;
  }
  storage.setItem(key, JSON.stringify(baselines));
  const reloaded = createBadgePreferenceStore(() => storage);
  assert.deepEqual(readSeenBadges(storage, undefined, badgeStorageKey(reloaded.getSnapshot())), baselines);

  store.setEnabled(false);
  assert.equal(storage.getItem(key), null);
  store.setEnabled(true);
  const nextKey = badgeStorageKey(store.getSnapshot());
  assert.notEqual(nextKey, key);
  storage.setItem(key, JSON.stringify(baselines)); // Delayed stale state cannot leak across generations.
  assert.deepEqual(readSeenBadges(storage, undefined, nextKey),
    { epic: null, media: null, marketplace: null, siege: null });
});

test("same-tab and cross-tab subscribers update, including off/on between storage events", () => {
  const { storage, store, events, storageEvent } = fixture();
  const other = createBadgePreferenceStore(() => storage, events);
  const localChanges = [];
  const remoteChanges = [];
  const unsubscribeLocal = store.subscribe(() => localChanges.push(store.getSnapshot()));
  const unsubscribeRemote = other.subscribe(() => remoteChanges.push(other.getSnapshot()));
  store.setEnabled(false);
  storageEvent(BADGE_PREFERENCE_KEY);
  assert.equal(remoteChanges.at(-1), "off");
  assert.equal(localChanges[0], "off");
  store.setEnabled(true);
  storageEvent(BADGE_PREFERENCE_KEY);
  const previous = other.getSnapshot();
  assert.equal(badgePreferenceEnabled(previous), true);
  store.setEnabled(false);
  store.setEnabled(true);
  storageEvent(BADGE_PREFERENCE_KEY);
  assert.notEqual(remoteChanges.at(-1), previous);
  assert.equal(remoteChanges.at(-1), store.getSnapshot());
  unsubscribeLocal();
  unsubscribeRemote();
  const count = remoteChanges.length;
  storageEvent(BADGE_PREFERENCE_KEY);
  assert.equal(remoteChanges.length, count);
});

test("disabled storage preserves the switch and generation in the current session", () => {
  const store = createBadgePreferenceStore(() => { throw Error("storage blocked"); });
  assert.equal(store.getSnapshot(), "on");
  store.setEnabled(false);
  assert.equal(store.getSnapshot(), "off");
  store.setEnabled(true);
  const previous = store.getSnapshot();
  assert.equal(badgePreferenceEnabled(previous), true);
  assert.equal(store.getSnapshot(), previous);
  store.setEnabled(false);
  store.setEnabled(true);
  assert.notEqual(store.getSnapshot(), previous);
});
