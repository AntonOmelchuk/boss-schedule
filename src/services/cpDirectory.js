import { getAuth } from "firebase/auth";
import { onValue, ref, runTransaction, serverTimestamp, update } from "firebase/database";

import { BASE_URL } from "../constants/general";
import { manualDetails, nameKey, updatedCpRecord } from "../utils/allianceDirectory";
import { CP_NAME_LIMIT, profileIdentityPatch } from "../utils/profileIdentity";
import { db } from "./firebase";

export { CP_NAME_LIMIT };
export const SHEET_URL_LIMIT = 2048;
const directoryPath = "cp_list";

export function googleSheetUrl(input) {
  try {
    const url = new URL(input.trim());
    const path = /^\/spreadsheets\/(?:u\/\d+\/)?d\/([A-Za-z0-9_-]+)(?:\/|$)/u.exec(url.pathname);
    if (url.origin !== "https://docs.google.com" || url.username || url.password || !path) return "";
    const edit = new URL(`https://docs.google.com/spreadsheets/d/${path[1]}/edit`);
    const gid = url.searchParams.get("gid") || new URLSearchParams(url.hash.slice(1)).get("gid");
    if (/^\d+$/u.test(gid || "")) edit.searchParams.set("gid", gid);
    return edit.href;
  } catch {
    return "";
  }
}

function cpLink(record) {
  const link = typeof record === "string" ? record : record?.url;
  return typeof link === "string" ? link : "";
}

export function subscribeToCpDirectory(onEntries, onError) {
  return onValue(ref(db, directoryPath), (snapshot) => {
    const entries = Object.entries(snapshot.val() || {}).map(([name, record]) => ({
      name, url: cpLink(record), manualRoster: manualDetails(record),
    }));
    entries.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" }));
    onEntries(entries);
  }, onError);
}

export async function changeCpDirectoryEntry(original, draft) {
  const name = draft?.name.trim();
  if (draft && (!name || name.length > CP_NAME_LIMIT || /[.#$[\]/]/u.test(name) ||
    [...name].some((letter) => letter.charCodeAt(0) < 32 || letter.charCodeAt(0) === 127))) return "invalidName";
  const rawUrl = draft?.url.trim();
  const url = rawUrl ? googleSheetUrl(rawUrl) : "";
  if (rawUrl && (!url || rawUrl.length > SHEET_URL_LIMIT)) return "invalidUrl";

  let error;
  const result = await runTransaction(ref(db, directoryPath), (current) => {
    error = "";
    const entries = Object.entries(current || {});
    const existing = entries.find(([key]) => key === original?.name);
    if (original && (!existing || cpLink(existing[1]) !== original.url ||
      JSON.stringify(manualDetails(existing[1])) !== JSON.stringify(original.manualRoster))) {
      error = "stale";
      return;
    }
    if (draft && entries.some(([key]) => key !== original?.name && nameKey(key) === nameKey(name))) {
      error = "duplicate";
      return;
    }
    const next = entries.filter(([key]) => key !== original?.name);
    if (draft) {
      const record = existing?.[1];
      next.push([name, updatedCpRecord(record, url, draft)]);
    }
    return Object.fromEntries(next);
  }, { applyLocally: false });

  return result.committed ? "" : error || "saveError";
}

export async function importMissingCpNames(names) {
  let added = 0;
  const result = await runTransaction(ref(db, directoryPath), (current) => {
    const records = Object.entries(current || {});
    const existing = new Set(records.map(([name]) => name.trim().toLowerCase()));
    const missing = names.filter((name) => !existing.has(name.toLowerCase()));
    added = missing.length;
    if (!added) return;
    return Object.fromEntries([...records, ...missing.map((name) => [name, { url: "" }])]);
  }, { applyLocally: false });

  return result.committed ? added : 0;
}

async function getProfileAuth(discordId) {
  const auth = getAuth();
  await auth.authStateReady();
  const user = auth.currentUser;
  if (!user || user.isAnonymous || user.uid !== discordId) throw new Error("signInAgain");
  return user;
}

export async function fetchProfileCps(discordId, signal) {
  const user = await getProfileAuth(discordId);
  const response = await fetch(`${BASE_URL}/api/auth/profile/cps`, {
    headers: { Authorization: `Bearer ${await user.getIdToken()}` },
    signal,
  });
  if (response.status === 401 || response.status === 403) throw new Error("signInAgain");
  if (!response.ok) throw new Error("directoryError");
  return response.json();
}

export async function fetchCpRoster(cp, signal) {
  const response = await fetch(`${BASE_URL}/api/cp-players?${new URLSearchParams({ cp })}`, { signal });
  if (response.status === 404) return [];
  if (!response.ok) throw new Error("rosterError");
  return response.json();
}

export async function saveProfileIdentity(discordId, cp, name) {
  const user = await getProfileAuth(discordId);
  const profile = profileIdentityPatch(cp, name);
  await update(ref(db, `users/${user.uid}`), { ...profile, updated_at: serverTimestamp() });
  return profile;
}
