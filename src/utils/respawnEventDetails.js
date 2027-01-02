import { participantLists, registrationIsClosed } from "./siegeParticipants.js";

export function siegeDetails(value, occurrence) {
  const updatedAt = value?.updatedAt;
  return {
    ...participantLists(value),
    registrationClosed: registrationIsClosed(value, occurrence),
    updatedAt: Number.isSafeInteger(updatedAt) && updatedAt > 0 && updatedAt <= 8640000000000000
      ? updatedAt : null,
  };
}

export function respawnCountdown(ts, now) {
  if (!Number.isFinite(ts) || ts <= 0 || !Number.isFinite(new Date(ts).getTime())) {
    return { status: "unknown", remaining: null };
  }
  return { status: ts <= now ? "elapsed" : "upcoming", remaining: Math.max(0, ts - now) };
}
