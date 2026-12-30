import { getAuth } from "firebase/auth";

import { BASE_URL } from "../constants/general";
import { buildLootHistoryQuery } from "../utils/lootHistory";
import { getDiscordSession } from "./discordSession";

async function request(path, uid, options = {}) {
  const auth = getAuth();
  await auth.authStateReady();
  const session = await getDiscordSession(auth.currentUser, uid);
  if (!session) throw new Error("Administrator sign-in required");
  const response = await fetch(BASE_URL + "/api/loot/admin/" + path, {
    cache: "no-store",
    ...options,
    headers: { Authorization: "Bearer " + session.token, "Content-Type": "application/json" },
  });
  if (!response.ok) {
    const error = new Error("Loot administration request failed");
    error.status = response.status;
    throw error;
  }
  return response.json();
}

export function fetchLootHistory(uid, filters, offset, signal, view = "history") {
  const query = buildLootHistoryQuery(filters, offset, view);
  return request("history?" + query, uid, { signal });
}

export function fetchLootRecord(uid, scope, id, signal) {
  return request(`history/${encodeURIComponent(id)}?scope=${scope}`, uid, { signal });
}

export function deleteLootTest(uid, id) {
  return request(`test/history/${encodeURIComponent(id)}`, uid, { method: "DELETE" });
}

export function voidLootRecord(uid, id, reason) {
  return request(`history/${encodeURIComponent(id)}/void`, uid, {
    method: "POST", body: JSON.stringify({ reason }),
  });
}


export function saveManualLoot(uid, payload) {
  return request("history/manual", uid, { method: "POST", body: JSON.stringify(payload) });
}
