import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

test("native select markup is centralized in NativeSelect", () => {
  const src = fileURLToPath(new URL("../src/", import.meta.url));
  const rawSelects = [];
  for (const entry of readdirSync(src, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || !/\.[jt]sx?$/.test(entry.name)) continue;
    const path = join(entry.parentPath, entry.name);
    if (/<select(?:\s|>)/.test(readFileSync(path, "utf8"))) rawSelects.push(path);
  }
  assert.deepEqual(rawSelects, [join(src, "components/UI/NativeSelect.jsx")]);
});
