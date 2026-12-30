import test from "node:test";
import assert from "node:assert/strict";
import { crestFileError, crestSources, validCombinedCrest, MAX_CREST_BYTES } from "../src/utils/clanCrests.js";
import { clanChanges } from "../src/utils/allianceDirectory.js";

const png = "data:image/png;base64," + btoa("\x89PNG\r\n\x1a\n");
test("accepts supported raster data and HTTPS links", () => {
  assert.equal(validCombinedCrest(png), true);
  assert.equal(validCombinedCrest("https://example.com/flag.webp"), true);
  assert.equal(validCombinedCrest("data:image/jpeg;base64," + btoa("\xff\xd8\xff")), true);
  assert.equal(validCombinedCrest("data:image/webp;base64," + btoa("RIFF1234WEBP")), true);
});
test("rejects unsafe and invalid sources", () => {
  for (const value of ["", "http://example.com", "https://u:p@example.com", "data:image/svg+xml;base64,AAAA",
    "data:image/png;base64,AAAA", "javascript:alert(1)", png + "!", "data:image/png;base64," + btoa("\x89PNG\r\n\x1a\n" + "x".repeat(MAX_CREST_BYTES))]) {
    assert.equal(validCombinedCrest(value), false);
  }
});
test("validates upload MIME and raw size", () => {
  assert.equal(crestFileError({type:"image/png", size:MAX_CREST_BYTES}), null);
  assert.equal(crestFileError({type:"image/png", size:MAX_CREST_BYTES+1}), "crestFileSize");
  assert.equal(crestFileError({type:"image/svg+xml", size:100}), "crestFileType");
});
test("legacy and invalid combined fall back to separate", () => {
  const old = {crest:"https://example.com/c.png", allyCrest:"https://example.com/a.png", combinedCrest:png};
  assert.deepEqual(crestSources(old), {combined:null, ally:old.allyCrest, clan:old.crest});
  assert.equal(crestSources({...old, crestMode:"combined"}).combined, png);
  assert.equal(crestSources({...old, crestMode:"combined", combinedCrest:"bad"}).combined, null);
});
test("switching mode updates only mode, keeping both sets", () => {
  const clan = {id:"A", name:"A", crest:"https://example.com/c.png", allyCrest:"https://example.com/a.png",
    combinedCrest:png, crestMode:"combined", leader:"", displayName:""};
  const {updates} = clanChanges(clan, {...clan, crestMode:"separate"}, [], {});
  assert.deepEqual(updates, {"clans/A/crestMode":null});
  const old = {...clan, crestMode:undefined};
  assert.deepEqual(clanChanges(old, clan, [], {}).updates, {"clans/A/crestMode":"combined"});
});
