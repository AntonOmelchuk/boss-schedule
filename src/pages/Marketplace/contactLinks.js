const DISCORD_ID = /^\d{17,20}$/;
const DISCORD_NAME = /^@?[a-z\d_.]{2,32}(?:#\d{4})?$/i;
const DISCORD_PROFILE = /^(?:https:\/\/)?(?:www\.)?discord\.com\/users\/(\d{17,20})\/?$/i;
const TELEGRAM_USERNAME = /^[a-z][a-z\d_]{3,31}$/i;
const TELEGRAM_LINK = /^(?:https:\/\/)?(?:t\.me|telegram\.me)\/([a-z][a-z\d_]{3,31})\/?$/i;

export function getContactLink(field, contact, ownerUid) {
  if (typeof contact !== "string" || !contact.trim()) return null;
  const value = contact.trim();

  if (field === "telegram") {
    const username = TELEGRAM_LINK.exec(value)?.[1] || value.replace(/^@/, "");
    return TELEGRAM_USERNAME.test(username) ? `https://t.me/${username}` : null;
  }

  if (field === "discord") {
    const explicitId = DISCORD_PROFILE.exec(value)?.[1] || (DISCORD_ID.test(value) ? value : null);
    const target = explicitId || (DISCORD_NAME.test(value) ? ownerUid : null);
    return typeof target === "string" && DISCORD_ID.test(target) ? `https://discord.com/users/${target}` : null;
  }

  return null;
}
