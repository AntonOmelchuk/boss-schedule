import { castleIconUrl } from "./castleIcons.js";

export const CLAN_HALL_NAMES = {
  "bandit stronghold": "bandit-stronghold",
  "wild beast reserve": "wild-beast-reserve",
  "fortress of resistance": "fortress-of-resistance",
  "devastated castle": "devastated-castle",
  "fortress of the dead": "fortress-of-the-dead",
  "rainbow spring chateau": "rainbow-spring-chateau",
};

export function holdingArtwork(name, category, icon) {
  if (typeof name !== "string") return null;

  if (category === "ch") {
    const label = name.trim().toLowerCase()
      .replace(/^ch(?:\s*:\s*|\s+)/, "")
      .replace(/\s+/g, " ")
      .replace(/^rainbow springs chateau$/, "rainbow spring chateau")
      .replace(/château$/, "chateau");
    const slug = Object.hasOwn(CLAN_HALL_NAMES, label) ? CLAN_HALL_NAMES[label] : null;
    return slug ? { src: `/clan-halls/${slug}.webp`, scale: 1 } : null;
  }

  const src = castleIconUrl(name, category, icon);
  // Rune and clan hall artwork is already square. Older castle art has letterboxing.
  return src ? { src, scale: src === "/castles/rune.webp" ? 1 : 1.78 } : null;
}
