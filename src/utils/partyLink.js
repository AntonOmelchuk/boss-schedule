export function partyLink(name, days = 30) {
  return `/statistics/cp/${encodeURIComponent(name.trim())}?days=${days}`;
}
