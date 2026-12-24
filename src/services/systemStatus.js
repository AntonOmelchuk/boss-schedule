import { getAuth } from "firebase/auth";

import { version } from "../../package.json";
import { isSharedDev } from "../constants/deployment";
import { BASE_URL } from "../constants/general";
import { getPWADisplayMode } from "../hooks/useIsPWA";
import { clientDetails } from "./activity";
import { getInstallation } from "./diagnosticPreference";
import { getDiscordSession } from "./discordSession";

const build = import.meta.env.VITE_BUILD_ID;
export const canReport = Boolean(build && (isSharedDev || location.origin === "https://iron-gates.vercel.app"));
export const environment = location.origin === "https://iron-gates.vercel.app" ? "production" : "dev";

async function authorization(uid) {
  if (!uid) return {};
  const auth = getAuth();
  await auth.authStateReady();
  const session = await getDiscordSession(auth.currentUser, uid);
  if (!session) throw new Error("Sign in required");
  return { Authorization: "Bearer " + session.token };
}

async function post(uid, body, remove) {
  const headers = await authorization(uid);
  if (!remove && getInstallation(uid) !== body.installation) return;
  const response = await fetch(BASE_URL + "/api/system/activity" + (remove ? "/remove" : ""), {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout?.(12000),
  });
  if (!response.ok) throw new Error("Report unavailable");
}

// Queue removal after any in-flight report so disabling the setting wins.
let pending = Promise.resolve();
export function reportActivity(uid, installation, remove = false) {
  const body = remove ? { installation } : {
    installation, build, version, ...clientDetails(navigator, getPWADisplayMode()),
  };
  pending = pending.catch(() => {}).then(() => post(uid, body, remove));
  return pending;
}

async function read(url, signal, headers) {
  const response = await fetch(url, { signal, headers, cache: "no-store" });
  if (!response.ok) throw new Error("Status unavailable");
  return response.json();
}

export async function loadActivity(uid, period, signal) {
  if (!uid) throw new Error("Sign in required");
  const url = BASE_URL + "/api/system/status?environment=" + environment + "&period=" + period;
  const result = await read(url, signal, await authorization(uid));
  if (!Array.isArray(result.members) || !Array.isArray(result.guests)) throw new Error("Invalid status");
  return result;
}

export async function publishedRelease(signal) {
  const release = await read("/version.json", signal);
  if (!release.version || !release.build) throw new Error("No release metadata");
  return release;
}

export async function pingApi(signal) {
  const start = performance.now();
  const result = await read(BASE_URL + "/api/ping", signal);
  if (result.status !== "ok") throw new Error("Ping failed");
  return Math.round(performance.now() - start);
}
