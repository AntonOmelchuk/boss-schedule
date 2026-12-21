import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";

import { CLAN_HALL_NAMES, holdingArtwork } from "../src/utils/holdingIcons.js";

test("all six known clan halls have square, bundled artwork", () => {
  assert.equal(Object.keys(CLAN_HALL_NAMES).length, 6);
  for (const [name, slug] of Object.entries(CLAN_HALL_NAMES)) {
    const expected = { src: `/clan-halls/${slug}.webp`, scale: 1 };
    assert.deepEqual(holdingArtwork(name, "ch"), expected);
    assert.deepEqual(holdingArtwork(`CH: ${name.toUpperCase()}`, "ch"), expected);
    assert.deepEqual(holdingArtwork(`CH ${name}`, "ch"), expected);
    assert.ok(existsSync(new URL(`../public${expected.src}`, import.meta.url)));
  }
});

test("Rune uses full square artwork and existing castle crops remain unchanged", () => {
  assert.deepEqual(holdingArtwork("Siege: Rune", "siege"), { src: "/castles/rune.webp", scale: 1 });
  assert.deepEqual(holdingArtwork("Siege: Aden", "siege"), { src: "/castles/aden.webp", scale: 1.78 });
  assert.deepEqual(holdingArtwork("Rainbow Springs Chateau", "ch"),
    { src: "/clan-halls/rainbow-spring-chateau.webp", scale: 1 });
  assert.equal(holdingArtwork("Bandit Stronghold", "epic"), null);
  assert.equal(holdingArtwork("Devastated Castle", "siege"), null);
  assert.equal(holdingArtwork("Aden", "ch"), null);
  assert.equal(holdingArtwork("Unrecognized", "ch"), null);
});
