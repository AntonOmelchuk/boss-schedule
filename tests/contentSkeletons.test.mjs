import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const source = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("marketplace shows skeleton only for pending list; error and empty states remain independent", () => {
  const page = source("src/pages/Marketplace/MarketplacePage.jsx");
  assert.match(page, /loadState === "loading" \? \(\s*<ListingGridSkeleton/);
  assert.match(page, /loadState === "loadError" \? \(\s*<div role="alert"/);
  assert.match(page, /visibleListings.length \?/);
});

test("roster has a local loading shell, with reduced-motion and accessible loading states", () => {
  const page = source("src/pages/CpManagement/CpManagementPage.jsx");
  assert.match(page, /if \(isLoading\)[\s\S]*?<ClanBoardSkeleton/);
  assert.match(page, /if \(error\)/);
  for (const name of ["ClanBoardSkeleton", "ListingGridSkeleton"]) {
    const component = source(`src/components/skeletons/${name}.jsx`);
    assert.match(component, /aria-busy="true"/);
    assert.match(component, /motion-safe:animate-pulse/);
  }
});
