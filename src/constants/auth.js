import { discordCallback } from "./deployment";

export const DISCORD_CLIENT_ID = import.meta.env.VITE_DISCORD_CLIENT_ID;
export const REDIRECT_URI = discordCallback(globalThis.location?.origin, import.meta.env.VITE_DISCORD_REDIRECT_URI);

const STATE_KEY = "discordOAuth";
const STANDARD_CONTEXT = "standard";
const MARKETPLACE_CONTEXT = "marketplace";

const discordParams = new URLSearchParams({
  client_id: DISCORD_CLIENT_ID,
  redirect_uri: REDIRECT_URI,
  response_type: "code",
  scope: "identify",
});

const DISCORD_AUTH_URL = `https://discord.com/oauth2/authorize?${discordParams}`;

export function beginDiscordLogin(context = STANDARD_CONTEXT) {
  const state = `${context}.${crypto.randomUUID()}`;
  sessionStorage.setItem(STATE_KEY, state);
  const url = new URL(DISCORD_AUTH_URL);
  url.searchParams.set("state", state);
  window.location.assign(url.href);
}

export function beginMarketplaceDiscordLogin() {
  beginDiscordLogin(MARKETPLACE_CONTEXT);
}

export function consumeDiscordState(state) {
  if (!state || state !== sessionStorage.getItem(STATE_KEY)) return null;
  sessionStorage.removeItem(STATE_KEY);
  return state.startsWith(`${MARKETPLACE_CONTEXT}.`) ? MARKETPLACE_CONTEXT : STANDARD_CONTEXT;
}

export function hasProfileIdentity(user) {
  return Boolean(user?.char_name?.trim() && user?.cp_name?.trim());
}
