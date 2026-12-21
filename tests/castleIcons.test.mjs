import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";

import { CASTLE_NAMES, castleIconUrl } from "../src/utils/castleIcons.js";

test("every castle maps to its bundled artwork", () => {
  assert.equal(CASTLE_NAMES.length, 9);
  for (const name of CASTLE_NAMES) {
    const src = castleIconUrl(`Siege: ${name.toUpperCase()}`, "siege");
    assert.equal(src, `/castles/${name}.webp`);
    assert.ok(existsSync(new URL(`../public${src}`, import.meta.url)));
  }
});

test("normalize siege labels, preserve unrelated events and fallbacks", () => {
  assert.equal(castleIconUrl("  Siege Aden  ", "siege"), "/castles/aden.webp");
  assert.equal(castleIconUrl("Castle Aden", "siege"), "/castles/aden.webp");
  assert.equal(castleIconUrl("Aden Castle", undefined, "🏰"), "/castles/aden.webp");
  assert.equal(castleIconUrl("Aden", "ch", "🏰"), null);
  assert.equal(castleIconUrl("Aden", "epic"), null);
  assert.equal(castleIconUrl("Aden"), null);
  assert.equal(castleIconUrl("Aden Something", "siege"), null);
  assert.equal(castleIconUrl(undefined, "siege"), null);
});
