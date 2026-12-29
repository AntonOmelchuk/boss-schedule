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

const lootPage = () => readFileSync(new URL("../src/pages/LootRandomizer/LootRandomizerPage.jsx", import.meta.url), "utf8");

test("switching loot modes reuses the weekly preview and cannot restart the initial overlay", () => {
  const page = lootPage();
  const requestEffect = page.match(/useEffect\(\(\) => \{\s*const controller = new AbortController\(\);\s*fetchWeeklyPreview[\s\S]*?\}, \[([^\]]*)\]\);/);
  assert.ok(requestEffect);
  assert.equal(requestEffect[1], "previewRevision");
  assert.match(page, /usePagePending\(partiesLoading \|\| \(weighted && initialPreviewLoading\)\)/);
  const switchMode = page.match(/onClick=\{\(\) => \{\s*setInitialPreviewLoading\(false\);\s*setMode\(value\);[\s\S]*?\}\}/);
  assert.ok(switchMode);
  assert.doesNotMatch(switchMode[0], /setPreview\(|refreshPreview\(|setPreviewRevision\(/);
});

test("manual refresh and stale-snapshot recovery invalidate weighted rolls without a full-page loader", () => {
  const page = lootPage();
  assert.match(page, /const refreshPreview = \(\) => \{\s*setInitialPreviewLoading\(false\);\s*setPreview\(null\);\s*setPreviewError\(false\);\s*setPreviewRevision/);
  assert.match(page, /if \(error.status === 409\) refreshPreview\(\)/);
  assert.match(page, /const canRoll = canDraw && \(!weighted \|\| Boolean\(preview && selected.length\)\)/);
  assert.match(page, /role="status" aria-busy="true"[\s\S]*?t\.loot\.previewLoading/);
  assert.match(page, /t\.loot\.previewError/);
});
