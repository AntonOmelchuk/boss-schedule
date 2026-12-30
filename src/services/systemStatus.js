import { getAuth } from "firebase/auth";

import { version } from "../../package.json";
import { isSharedDev } from "../constants/deployment";
import { BASE_URL } from "../constants/general";
import { getPWADisplayMode } from "../hooks/useIsPWA";
import { launchDetails } from "./activity";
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

export function reportLaunch() {
  return sendVersion("launch", {});
}

export async function reportMemberVersion(uid) {
  if (!uid) return;
  return sendVersion("member-version", await authorization(uid));
}

async function sendVersion(endpoint, headers) {
  const body = { build, version, ...launchDetails(navigator, getPWADisplayMode()) };
  await fetch(BASE_URL + "/api/system/" + endpoint, {
    method: "POST",
    credentials: "omit",
    referrerPolicy: "no-referrer",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout?.(12000),
  });
}

async function read(url, signal, headers) {
  const response = await fetch(url, { signal, headers, cache: "no-store" });
  if (!response.ok) throw new Error("Status unavailable");
  return response.json();
}

export async function loadActivity(uid, period, signal) {
  if (!uid) throw new Error("Sign in required");
  const query = new URLSearchParams({ scope: "launches", environment, period });
  const url = BASE_URL + "/api/system/status?" + query;
  const result = await read(url, signal, await authorization(uid));
  if (!Array.isArray(result.launches) || !Array.isArray(result.members)) throw new Error("Invalid status");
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

export async function loadDiagnostics(uid, signal) {
  if (!uid) throw new Error("Sign in required");
  const result = await read(BASE_URL + "/api/system/diagnostics", signal, await authorization(uid));
  if (!Array.isArray(result.rows)) throw new Error("Invalid diagnostics");
  return result;
}
