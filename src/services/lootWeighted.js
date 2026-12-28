import { getAuth } from "firebase/auth";

import { BASE_URL } from "../constants/general";
import { getDiscordSession } from "./discordSession";

async function request(path, options) {
  const response = await fetch(BASE_URL + "/api/loot/weighted/" + path, {
    cache: "no-store", ...options,
  });
  if (!response.ok) {
    const error = new Error("Weighted randomizer unavailable");
    error.status = response.status;
    throw error;
  }
  return response.json();
}

export async function fetchWeeklyPreview(signal, refresh = false) {
  const data = await request("preview" + (refresh ? "?refresh=true" : ""), { signal });
  const valid = data && typeof data.snapshot_id === "string" && data.snapshot_id.length === 64 &&
    Array.isArray(data.parties) && data.policy?.dkp_percent === 60 && data.policy?.random_percent === 40 &&
    Number.isFinite(Number(data.reference_points)) && Number(data.reference_points) > 0 &&
    Number.isFinite(Number(data.minimum_points)) && typeof data.week_start === "string" &&
    typeof data.week_end === "string" && data.parties.every((party) =>
    typeof party.name === "string" && typeof party.eligible === "boolean" &&
      (party.points === null ? !party.eligible : Number.isFinite(Number(party.points)) && Number(party.points) >= 0));
  if (!valid) throw new Error("Invalid weekly points preview");
  return data;
}

export async function rollWeighted(preview, participants, lots, uid, signal) {
  const headers = { "Content-Type": "application/json" };
  if (uid) {
    const auth = getAuth();
    await auth.authStateReady();
    const session = await getDiscordSession(auth.currentUser, uid);
    if (!session) throw new Error("Sign in required");
    headers.Authorization = "Bearer " + session.token;
  }
  return request("roll", {
    method: "POST", headers, signal,
    body: JSON.stringify({
      snapshot_id: preview.snapshot_id,
      participants: participants.map(({ name }) => name),
      lots: lots.map(({ items, customText }) => ({
        items: items.map(({ name, count }) => ({ name, count })), description: customText,
      })),
    }),
  });
}

export function weightedQueue(preview, participants, signal) {
  return request("queue", {
    method: "POST", signal, headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ snapshot_id: preview.snapshot_id, participants: participants.map(({ name }) => name) }),
  });
}
