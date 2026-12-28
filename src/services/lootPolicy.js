import { getAuth } from "firebase/auth";

import { BASE_URL } from "../constants/general";
import { getDiscordSession } from "./discordSession";

function validatedPolicy(data) {
  if (!Number.isInteger(data.minimum_percent) || data.minimum_percent < 0 ||
    data.minimum_percent > 100 || data.dkp_percent !== 60 || data.random_percent !== 40) {
    throw new Error("Invalid loot policy");
  }
  return data;
}

export async function fetchLootPolicy(signal) {
  const response = await fetch(BASE_URL + "/api/loot/policy", { cache: "no-store", signal });
  if (!response.ok) throw new Error("Loot policy unavailable");
  return validatedPolicy(await response.json());
}

export async function saveLootPolicy(minimumPercent, uid) {
  const auth = getAuth();
  await auth.authStateReady();
  const session = await getDiscordSession(auth.currentUser, uid);
  if (!session) throw new Error("Sign in required");
  const response = await fetch(BASE_URL + "/api/loot/policy", {
    method: "PUT",
    headers: { Authorization: "Bearer " + session.token, "Content-Type": "application/json" },
    body: JSON.stringify({ minimum_percent: minimumPercent }),
    signal: AbortSignal.timeout?.(15000),
  });
  if (!response.ok) throw new Error("Loot policy save failed");
  return validatedPolicy(await response.json());
}
