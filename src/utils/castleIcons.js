export const CASTLE_NAMES = [
  "gludio", "dion", "giran", "oren", "aden", "innadril", "goddard", "rune", "schuttgart",
];

export function castleIconUrl(name, category, icon) {
  if (typeof name !== "string") return null;
  if (category && category !== "siege") return null;
  if (category !== "siege" && icon !== "🏰") return null;

  const castle = name.trim().toLowerCase()
    .replace(/^siege(?:\s*:\s*|\s+)/, "")
    .replace(/^castle\s+/, "")
    .replace(/\s+castle$/, "");
  return CASTLE_NAMES.includes(castle) ? `/castles/${castle}.webp` : null;
}
