import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

test("loot randomizer does not use browser-native confirmation popups", () => {
  const src = fileURLToPath(new URL("../src/pages/LootRandomizer/", import.meta.url));
  for (const entry of readdirSync(src, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || !/\.jsx?$/.test(entry.name)) continue;
    const path = join(entry.parentPath, entry.name);
    const source = readFileSync(path, "utf8");
    assert.doesNotMatch(source, /\b(?:window\.)?confirm\s*\(/, path);
  }
});
