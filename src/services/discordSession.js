export async function getDiscordSession(user, discordId) {
  if (!discordId || !user || user.isAnonymous || user.uid !== discordId) return null;
  const matches = (token) =>
    token.signInProvider === "custom" && token.claims.discord_id === discordId;
  let token = await user.getIdTokenResult();
  if (!matches(token)) token = await user.getIdTokenResult(true);
  return matches(token) ? token : null;
}
