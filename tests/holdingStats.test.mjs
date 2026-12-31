import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";

import { allianceProfiles, clanChanges, enemyDirectory } from "../src/utils/allianceDirectory.js";
import { CASTLE_NAMES } from "../src/utils/castleIcons.js";
import { getHoldings, illustration, pictureSources } from "../src/utils/holdingStats.js";
import { hasParticipantInfo, participantEdit } from "../src/utils/siegeParticipants.js";

const now = Date.UTC(2026, 11, 22, 14);
const events = {
  "Siege: Aden": { category: "siege", owner: " ARCANE ", relation: "alliance", respawnTimestamp: now / 1000 + 60 },
  "Siege Rune": { category: "siege", owner: "NPC", relation: "enemy", respawnTimestamp: now / 1000 - 10 },
  Giran: { type: "siege", owner: "Red", relation: "enemy" },
  "CH: Bandit Stronghold": { type: "ch", owner: "Blue", day: 2, time: "14:00", skip: true },
  Frintezza: { category: "epic" },
};
const clans = { Blue: { name: "Blue", displayName: "Arcane", leader: "Test", crest: "crest" } };

test("control totals include undated holdings, prefer NPC over stale relations and match clan aliases", () => {
  const { rows, counts } = getHoldings(events, clans, "siege", now);
  assert.deepEqual(counts, { alliance: 1, neutral: 1, enemy: 1 });
  assert.deepEqual(rows.map((r) => r.name), ["Aden", "Giran", "Rune"]);
  assert.equal(rows[0].clan.leader, "Test");
  assert.equal(rows[0].ts, now + 60000);
  assert.equal(rows[2].ts, null);
  assert.equal(rows[1].clan, undefined);
});

test("weekly UTC sieges roll forward at the start time and skipped alerts keep their holding", () => {
  const { rows } = getHoldings(events, clans, "ch", now);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].clan.crest, "crest");
  assert.equal(rows[0].ts, now + 7 * 86400000);
  assert.equal(getHoldings(events, clans, "ch", now - 1).rows[0].ts, now);
  assert.equal(getHoldings({}, {}, "ch", now).rows.length, 0);
});

test("all known holding images exist, with aliases and a safe fallback", () => {
  const castles = "Gludio Dion Giran Oren Aden Innadril Goddard Rune Schuttgart".split(" ");
  const halls = ["Bandit Stronghold", "Fortress of Resistance", "Fortress of the Dead", "Wild Beast Reserve",
    "Devastated Castle", "Rainbow Springs Château"];
  for (const name of [...castles, ...halls]) {
    const src = illustration(name, castles.includes(name) ? "siege" : "ch");
    assert.ok(src && existsSync(new URL("../public" + src, import.meta.url)), name);
  }
  assert.equal(illustration("New Hall", "ch"), null);
  assert.equal(illustration("Castle Aden", "siege"), "/holdings/aden.webp");
});

test("enemy profiles combine both crests across holdings and never assign ownership", () => {
  const holdings = { ...events, second: { type: "ch", owner: " RED ", relation: "enemy" } };
  const enemies = enemyDirectory(holdings, clans);
  assert.deepEqual(enemies, [{ name: "Red" }]);
  const draft = { name: "Red", displayName: "", leader: "A", crest: "https://test/clan", allyCrest: "https://test/ally" };
  const { updates, changes } = clanChanges(enemies[0], draft, [], holdings, true);
  assert.deepEqual(updates, {
    "clans/Red/name": "Red", "clans/Red/leader": "A", "clans/Red/enemy": true,
    "clans/Red/crest": draft.crest, "clans/Red/allyCrest": draft.allyCrest,
  });
  assert.deepEqual(changes, []);
  const saved = { ...clans, Red: { ...draft, enemy: true } };
  assert.deepEqual(allianceProfiles(saved), clans);
  assert.equal(enemyDirectory({}, saved)[0].id, "Red");
  for (const category of ["ch", "siege"]) {
    const row = getHoldings(holdings, saved, category, now).rows.find((item) => item.side === "enemy");
    assert.equal(row.clan.allyCrest, draft.allyCrest);
    assert.equal(row.clan.crest, draft.crest);
  }
});

test("each castle has HD art, with optional CDN priority and original fallback", () => {
  for (const name of CASTLE_NAMES) {
    const src = illustration(name, "siege");
    const hd = `/holdings/hd-v1/${name}.webp`;
    assert.ok(existsSync("public" + hd));
    assert.deepEqual(pictureSources(src, "siege"), ["https://pub-198cc158f5564f2b939d81cfb73add34.r2.dev" + hd, hd, src]);
    assert.deepEqual(pictureSources(src, "siege", ""), [hd, src]);
    assert.deepEqual(pictureSources(src, "siege", "https://images.test/"), ["https://images.test" + hd, hd, src]);
  }
  const hall = illustration("Bandit Stronghold", "ch");
  assert.deepEqual(pictureSources(hall, "ch", "https://images.test"), [hall]);
  assert.deepEqual(pictureSources(null, "siege"), []);
});

test("participant editing deduplicates pasted names, flags opposing entries and only patches edited sides", () => {
  const saved = { alliance: ["A"], enemy: ["B"] };
  assert.equal(participantEdit(saved, { ...saved, enemy: "B, a" }).conflict, "a");
  assert.deepEqual(participantEdit(saved, { ...saved, enemy: " B;C\n c , D " }).changes,
    { "siegeParticipants/enemy": ["B", "C", "D"] });
  assert.deepEqual(participantEdit(saved, { ...saved, alliance: "" }).changes,
    { "siegeParticipants/alliance": null });
  assert.deepEqual(participantEdit(undefined, {}).changes, {});
});

test("siege lists resolve clan aliases independently of ownership for castles and halls", () => {
  for (const category of ["ch", "siege"]) {
    const data = { Test: { category, owner: "NPC", siegeParticipants: { alliance: ["Arcane"], enemy: ["Red"] } } };
    const { rows, counts } = getHoldings(data, clans, category, now);
    assert.equal(rows[0].participants.alliance[0].clan.crest, "crest");
    assert.equal(rows[0].participants.enemy[0].title, "Red");
    assert.equal(rows[0].participants.updatedAt, null);
    data.Test.siegeParticipants.updatedAt = 1798054200000;
    assert.equal(getHoldings(data, clans, category, now).rows[0].participants.updatedAt, 1798054200000);
    assert.equal(counts.neutral, 1);
  }
});

test("closed registrations show even an empty final list, and only for the relevant holding and date", () => {
  const siege = now + 60_000;
  const data = {
    Aden: { category: "siege", respawnTimestamp: siege / 1000,
      siegeParticipants: { registrationClosedFor: siege } },
    Rune: { category: "siege", respawnTimestamp: siege / 1000 },
  };
  const rows = getHoldings(data, {}, "siege", now).rows;
  const aden = rows.find(row => row.name === "Aden").participants;
  const rune = rows.find(row => row.name === "Rune").participants;
  assert.equal(aden.registrationClosed, true);
  assert.equal(hasParticipantInfo(aden), true);
  assert.equal(rune.registrationClosed, false);
  assert.equal(hasParticipantInfo(rune), false);
  assert.equal(getHoldings(data, {}, "siege", siege).rows[0].participants.registrationClosed, false);
  data.Aden.respawnTimestamp += 14 * 86400;
  data.Aden.siegeParticipants.alliance = ["A"];
  const next = getHoldings(data, {}, "siege", siege).rows.find(row => row.name === "Aden").participants;
  assert.equal(next.registrationClosed, false);
  assert.equal(hasParticipantInfo(next), true);
});

test("a clan hall registration closes for one weekly UTC occurrence only", () => {
  const scheduled = now + 7 * 86400000;
  const data = { Test: { type: "ch", day: 2, time: "14:00",
    siegeParticipants: { registrationClosedFor: scheduled } } };
  assert.equal(getHoldings(data, {}, "ch", now).rows[0].participants.registrationClosed, true);
  assert.equal(getHoldings(data, {}, "ch", scheduled).rows[0].participants.registrationClosed, false);
});
