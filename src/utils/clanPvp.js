const HOUR = 3600000;
export const PVP_SKIP_PATH = "regroups/clanPvp/skips";

const isWeekday = (date) => {
  const dow = date.getUTCDay();
  return dow >= 1 && dow <= 5; // 1 = Monday, ..., 5 = Friday
};

export function clanPvpWindow(now) {
  const day = new Date(now);
  const start = day.setUTCHours(19, 0, 0, 0);
  const elapsed = now - start;
  const active = isWeekday(day) && elapsed >= 0 && elapsed < HOUR;

  if (now >= start) day.setUTCDate(day.getUTCDate() + 1);
  // If it is a weekday - go to the next day
  while (!isWeekday(day)) {
    day.setUTCDate(day.getUTCDate() + 1);
  }

  return {
    next: day.getTime(),
    ...clanPvpProgress(active ? elapsed : -1),
  };
}

export function clanPvpProgress(elapsed) {
  const active = elapsed >= 0 && elapsed < HOUR;
  return {
    active,
    percent: active ? (elapsed / HOUR) * 100 : 0,
    remaining: active ? Math.ceil((HOUR - elapsed) / 1000) : 0,
  };
}

export function validPvpDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return (
    Number.isFinite(date.getTime()) &&
    isWeekday(date) &&
    date.toISOString().startsWith(value)
  );
}
