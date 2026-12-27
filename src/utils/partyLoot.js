// The sheet starts in 2026 and lists drops in farm order. Its short dates omit the year.
const FIRST_YEAR = 2026;
const MONTHS = "jan feb mar apr may jun jul aug sep oct nov dec".split(" ");

function parseDate(value) {
  const text = String(value ?? "").trim();
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (iso) return { year: +iso[1], month: +iso[2], day: +iso[3] };
  const match = /^(\d{1,2})-([a-z]{3})(?:-(\d{4}))?$/i.exec(text);
  if (!match) return null;
  const month = MONTHS.indexOf(match[2].toLowerCase()) + 1;
  return month ? { day: +match[1], month, year: Number(match[3]) || null } : null;
}

function shareDate(value, year, farmMonth) {
  const parts = parseDate(value);
  if (!parts) return null;
  // A December drop can be distributed in January.
  const fullYear = parts.year ?? (year + Number(farmMonth - parts.month > 6));
  const date = new Date(Date.UTC(fullYear, parts.month - 1, parts.day));
  if (date.getUTCMonth() + 1 !== parts.month || date.getUTCDate() !== parts.day) return null;
  return date.toISOString().slice(0, 10);
}

export function partyLoot(records, party, { start, end }) {
  let year = FIRST_YEAR;
  let month = 0;
  let undated = 0;
  let total = 0;
  const items = [];
  for (const row of records) {
    // Track rollovers across the whole sheet, even for a CP's first item in a new year.
    const farm = parseDate(row.farm_date);
    if (farm) {
      year = farm.year ?? (year + Number(month - farm.month > 6));
      month = farm.month;
    }
    if (!party || !row.is_shared || row.assigned_cp !== party) continue;
    const date = shareDate(row.share_date, year, month);
    if (!date) undated++;
    if (start && (!date || date < start || date > end)) continue;
    items.push({ ...row, date });
    total += Number(row.price_gb) || 0;
  }
  items.sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  return { items, total, undated };
}
