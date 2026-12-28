const DEV_ORIGIN = "https://iron-gates-git-dev-tobe-l2.vercel.app";
const PROD_ORIGIN = "https://iron-gates.vercel.app";

export function apiBaseUrl(origin, configured) {
  if (origin === PROD_ORIGIN || origin === DEV_ORIGIN) return "";
  return configured?.replace(/\/+$/, "") || "http://localhost:8000";
}

export const isSharedDev = globalThis.location?.origin === DEV_ORIGIN;

export function isLootTestEnvironment(origin, developmentBuild = false) {
  return origin === DEV_ORIGIN || (developmentBuild && origin !== PROD_ORIGIN);
}

export function discordCallback(origin, configured) {
  if (origin === DEV_ORIGIN) return `${DEV_ORIGIN}/auth/callback`;
  return configured || "http://localhost:5173/auth/callback";
}
