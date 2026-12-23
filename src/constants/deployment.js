const DEV_ORIGIN = "https://iron-gates-git-dev-tobe-l2.vercel.app";

export const isSharedDev = globalThis.location?.origin === DEV_ORIGIN;

export function discordCallback(origin, configured) {
  if (origin === DEV_ORIGIN) return `${DEV_ORIGIN}/auth/callback`;
  return configured || "http://localhost:5173/auth/callback";
}
