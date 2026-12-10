export const DISCORD_CLIENT_ID = import.meta.env.VITE_DISCORD_CLIENT_ID;
export const REDIRECT_URI =
  import.meta.env.VITE_DISCORD_REDIRECT_URI ||
  "http://localhost:5173/auth/callback";

const MARKETPLACE_STATE_KEY = "marketplaceDiscordOAuth";
const MARKETPLACE_STATE_PREFIX = "marketplace.";

const discordParams = new URLSearchParams({
  client_id: DISCORD_CLIENT_ID,
  redirect_uri: REDIRECT_URI,
  response_type: "code",
  scope: "identify",
});

export const DISCORD_AUTH_URL = `https://discord.com/oauth2/authorize?${discordParams}`;

export function beginMarketplaceDiscordLogin() {
  const state = `${MARKETPLACE_STATE_PREFIX}${crypto.randomUUID()}`;
  sessionStorage.setItem(MARKETPLACE_STATE_KEY, state);
  const url = new URL(DISCORD_AUTH_URL);
  url.searchParams.set("state", state);
  window.location.assign(url.href);
}

export function consumeMarketplaceDiscordState(state) {
  if (!state?.startsWith(MARKETPLACE_STATE_PREFIX)) return "standard";
  const expectedState = sessionStorage.getItem(MARKETPLACE_STATE_KEY);
  if (state !== expectedState) return "invalid";
  sessionStorage.removeItem(MARKETPLACE_STATE_KEY);
  return "marketplace";
}
