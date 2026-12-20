import assert from "node:assert/strict";
import { test } from "node:test";

import { resolveRoster } from "../src/pages/CpManagement/resolveRoster.js";

const party = { name: "Riders", status: "active", clan: "Arcane", party_class: "Nukers", leader: "Leo" };

test("sheet assignments override saved clans but retain crests and roster counts", () => {
  const clans = { old: { name: "Legacy" }, id: { name: "ARCANE", crest: "logo" } };
  const metadata = { riders: { members_count: 7, clan_id: "old", party_type: "STOPPERS" } };
  const { cpList, cpMetaMap, clansMap } = resolveRoster([party], clans, metadata);
  assert.deepEqual(cpList, ["Riders"]);
  assert.equal(Object.keys(clansMap).length, 1);
  const cp = cpMetaMap.Riders;
  assert.equal(clansMap[cp.clan_id].crest, "logo");
  assert.equal(cp.members_count, 7);
  assert.equal(cp.firebaseKey, "riders");
  assert.equal(cp.party_type, "MAGES");
  assert.equal(metadata.riders.clan_id, "old");
});

test("new clans, unassigned parties and seasonal parties are handled separately", () => {
  const parties = [
    party,
    { ...party, name: "Solo", clan: "", party_class: "Warlords" },
    { ...party, name: "Utopia", status: "seasonal" },
    { ...party, name: "Inactive", status: "inactive" },
  ];
  const { cpList, cpMetaMap, clansMap } = resolveRoster(parties, {}, { Solo: { clan_id: "Legacy" } });
  assert.deepEqual(cpList, ["Riders", "Solo"]);
  assert.equal(Object.values(clansMap)[0].name, "Arcane");
  assert.equal(cpMetaMap.Solo.clan_id, null);
  assert.equal(cpMetaMap.Solo.members_count, 9);
  assert.equal(cpMetaMap.Solo.party_type, "STOPPERS");
});
