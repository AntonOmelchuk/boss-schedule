import { eventLabel, nameKey } from "./allianceDirectory.js";
import { isClanHall } from "./clanHall.js";
import { holdingArtwork } from "./holdingIcons.js";
import { participantLists, participantSides, registrationIsClosed } from "./siegeParticipants.js";

export const sides = ["alliance", "neutral", "enemy"];

export function illustration(name, category) {
  const icon = holdingArtwork(name.replace(/château$/i, "chateau"), category);
  return icon
    ? icon.src.replace(/^\/(castles|clan-halls)\//, "/holdings/")
    : null;
}

const CASTLE_ART_ORIGIN = "https://pub-198cc158f5564f2b939d81cfb73add34.r2.dev";

export function pictureSources(src, category, cdnOrigin = CASTLE_ART_ORIGIN) {
  if (!src) return [];
  if (category !== "siege") return [src];
  const hd = src.replace("/holdings/", "/holdings/hd-v1/");
  const origin = cdnOrigin?.trim().replace(/\/+$/, "");
  return origin ? [origin + hd, hd, src] : [hd, src];
}

export function nextHoldingSiege(event, now) {
  if (
    isClanHall(event) &&
    /^[0-6]$/.test(event.day) &&
    /^(?:[01]?\d|2[0-3]):[0-5]\d$/.test(event.time)
  ) {
    const [hours, minutes] = event.time.split(":").map(Number);
    const date = new Date(now);
    date.setUTCDate(date.getUTCDate() + Number(event.day) - date.getUTCDay());
    date.setUTCHours(hours, minutes, 0, 0);
    if (date.getTime() <= now) date.setUTCDate(date.getUTCDate() + 7);
    return date.getTime();
  }
  const ts = Number(event.respawnTimestamp) * 1000;
  return ts > now && Number.isFinite(new Date(ts).getTime()) ? ts : null;
}

export function getHoldings(events, clans, category, now) {
  const profiles = new Map();
  for (const [id, clan] of Object.entries(clans)) {
    for (const alias of [clan?.name || id, clan?.displayName]) {
      if (alias) profiles.set(nameKey(alias), clan);
    }
  }
  const counts = { alliance: 0, neutral: 0, enemy: 0 };
  const rows = [];
  for (const [key, raw] of Object.entries(events)) {
    if (!raw) continue;
    const kind = isClanHall(raw) ? "ch" : raw.category || raw.type;
    if (kind !== category) continue;
    const event = { ...raw, category };
    const name = eventLabel(key, event).trim();
    const owner = event.owner?.trim() || "NPC";
    const npc = nameKey(owner) === "npc";
    const location = event?.location || null;
    const clan = npc ? null : profiles.get(nameKey(owner));
    const side =
      !npc && sides.includes(event.relation) ? event.relation : "neutral";
    counts[side]++;
    const ts = nextHoldingSiege(event, now);
    const participants = participantLists(event.siegeParticipants);
    participants.registrationClosed = registrationIsClosed(event.siegeParticipants, ts);
    for (const group of participantSides) {
      participants[group] = participants[group].map((title) => ({
        title,
        clan: profiles.get(nameKey(title)),
      }));
    }
    const updatedAt = event.siegeParticipants?.updatedAt;
    participants.updatedAt =
      Number.isSafeInteger(updatedAt) &&
      updatedAt > 0 &&
      updatedAt <= 8640000000000000
        ? updatedAt
        : null;
    rows.push({
      key,
      // Respawn identifies badge entries by the original event label, not the display name.
      badgeId: raw.event,
      category,
      name,
      owner,
      side,
      clan,
      participants,
      location,
      ts,
      src: illustration(name, category),
    });
  }
  rows.sort(
    (a, b) =>
      (a.ts ?? Infinity) - (b.ts ?? Infinity) || a.name.localeCompare(b.name),
  );
  return { rows, counts };
}
