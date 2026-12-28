import { getAuth } from "firebase/auth";

import { BASE_URL } from "../constants/general";
import { getDiscordSession } from "./discordSession";

export async function fetchLootStats(signal) {
  const response = await fetch(BASE_URL + "/api/loot/stats", { signal, cache: "no-store" });
  if (!response.ok) throw new Error("Loot history unavailable");
  const data = await response.json();
  if (!Array.isArray(data.parties)) throw new Error("Invalid loot statistics");
  return data.parties;
}

export async function saveLootDraw(draw, uid, testMode = false) {
  const auth = getAuth();
  await auth.authStateReady();
  const session = await getDiscordSession(auth.currentUser, uid);
  if (!session) throw new Error("Sign in required");
  const weighted = draw.mode === "weighted";
  const path = testMode
    ? (weighted ? "/api/loot/admin/test/weighted/save" : "/api/loot/admin/test/draws")
    : (weighted ? "/api/loot/weighted/save" : "/api/loot/draws");
  const response = await fetch(BASE_URL + path, {
    method: "POST",
    headers: { Authorization: "Bearer " + session.token, "Content-Type": "application/json" },
    body: JSON.stringify(weighted ? { id: draw.id } : draw),
    signal: AbortSignal.timeout?.(15000),
  });
  if (!response.ok) throw new Error("Loot save failed");
  const result = await response.json();
  if (result.id !== draw.id) throw new Error("Invalid saved draw");
}
