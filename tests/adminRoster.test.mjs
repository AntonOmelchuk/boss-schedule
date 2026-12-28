import assert from "node:assert/strict";
import { test } from "node:test";

import {
  clanChanges, clanDirectory, eventGroups, liveRoster, manualDetails, updatedCpRecord, ownedKeys, rosterEntries, validClanName, validCrest,
} from "../src/utils/allianceDirectory.js";
import { persistedLoot } from "../src/utils/lootParties.js";
import { buildPartyOptions, customParty } from "../src/utils/partySelection.js";

const events = {
  "Siege Giran": { category: "siege", event: "Siege Giran", owner: "OldClan", respawnTimestamp: 123 },
  "Siege Aden": { category: "siege", event: "Siege: Aden", owner: "NPC" },
  "CH Castle": { category: "ch", event: "Devastated Castle", owner: "Arcane" },
  Queen: { category: "epic", event: "Queen Ant" },
  Tournament: { category: "pvp", event: "Other" },
};
const draft = { name: "Arcane", leader: "Leo", displayName: "", crest: "", allyCrest: "" };

test("event groups shorten only presentation labels and retain exact Firebase keys", () => {
  const groups = eventGroups(events);
  assert.deepEqual(groups.siege.map((x) => [x.key, x.label]), [["Siege Aden", "Aden"], ["Siege Giran", "Giran"]]);
  assert.equal(groups.epic[0].label, "Queen Ant");
  assert.equal(groups.other[0].key, "Tournament");
  assert.equal(events["Siege Aden"].event, "Siege: Aden");
});

test("sheet directory attaches links while keeping the original Firebase key for edits", () => {
  const record = { name: "IronGates", url: "roster" };
  const list = rosterEntries([{ name: "IRONGATES" }, { name: "New" }], [record, { name: "Legacy" }]);
  assert.equal(list.length, 2);
  assert.equal(list[0].record, record);
  assert.equal(list[0].url, "roster");
  assert.equal(list[1].url, "");
});

test("new sheet clans and saved clans share a single editor without losing legacy entries", () => {
  const list = clanDirectory([{ clan: "arcane", status: "active" }, { clan: "New", status: "active" }],
    { key: { name: "Arcane", leader: "Leo" }, OldClan: {} });
  assert.deepEqual(list.map((x) => [x.name, x.count]), [["Arcane", 1], ["New", 1], ["OldClan", 0]]);
  const clan = list[0];
  assert.equal(clan.leader, "Leo");
  const { updates } = clanChanges(clan, { ...draft, leader: "Alt" }, ownedKeys(clan, events), events);
  assert.deepEqual(updates, { "clans/key/leader": "Alt" });
});

test("ownership edits are limited to explicit holding transfers and never change timers", () => {
  const { updates, changes } = clanChanges(draft, draft, ["Siege Giran", "Queen"], events);
  assert.deepEqual(updates, {
    "regroups/events/Siege Giran/owner": "Arcane",
    "regroups/events/Siege Giran/relation": "alliance",
    "regroups/events/CH Castle/owner": "NPC",
    "regroups/events/CH Castle/relation": "neutral",
    "clans/Arcane/name": "Arcane",
  });
  assert.equal(changes.length, 2);
  assert.equal(events["Siege Giran"].respawnTimestamp, 123);
  assert.deepEqual(ownedKeys({name: "Other", displayName: "oldclan"}, events), ["Siege Giran"]);
});

test("clan keys and crest URLs are constrained", () => {
  for (const name of ["", "NPC", "abc/foo", "bad.key", "name#"]) assert.equal(validClanName(name), false);
  assert.ok(validClanName("Iron Gates"));
  assert.ok(validCrest("https://example.org/icon.png"));
  for (const url of ["javascript:alert(1)", "http://test", "https://user@test"]) assert.equal(validCrest(url), false);
});

test("custom participants survive an in-page roster update and become official without duplicates", () => {
  const custom = customParty("  Extra  ", []);
  assert.equal(custom.name, "Extra");
  assert.equal(customParty("eXtra", [custom]), null);
  assert.equal(customParty(" ", []), null);
  const roster = [{ name: "IronGates", status: "active" }];
  const parties = buildPartyOptions(roster, [custom]);
  assert.equal(parties.length, 2);
  assert.equal(customParty("irongates", parties), null);
  custom.active = false;
  const next = buildPartyOptions([...roster, { name: "EXTRA", status: "active" }], parties);
  assert.deepEqual(next[1], { name: "EXTRA", active: false, id: "cp:extra" });
  assert.equal(next.length, 2);
});

test("custom participants, winners and losing rolls never persist, including in legacy draws", () => {
  const official = { id: "cp:iron", name: "Iron", active: false };
  const extra = customParty("Extra", []);
  const lots = [{ id: "lot-1", customText: "Ring" }];
  const regular = { winnerPartyId: official.id, rolls: { [official.id]: 99 } };
  for (const result of [
    { ...regular, rolls: { ...regular.rolls, [extra.id]: 5 } },
    { winnerPartyId: extra.id, winnerPartyName: extra.name },
  ]) {
    const state = { parties: [official, extra], lots, results: [regular, result], shuffledParties: [extra] };
    assert.deepEqual(persistedLoot(state), { parties: [official], lots, results: [], draw: null, savedDrawId: null });
    assert.equal(state.parties.length, 2);
  }
  assert.deepEqual(persistedLoot({ parties: [official, extra], lots, results: [regular] }),
    { parties: [official], lots, results: [regular], draw: null, savedDrawId: null });
});

test("manual membership keeps private directory data and can be removed independently", () => {
  const record = { url: "link", extra: 1 };
  const draft = { manualRoster: { status: "active", clan: " Arcane ", leader: "Leo" } };
  const added = updatedCpRecord(record, record.url, draft);
  const manualRoster = manualDetails(added);
  assert.deepEqual(manualRoster, { status: "active", clan: "Arcane", leader: "Leo", party_class: "" });
  const entries = [{ name: "New", manualRoster }, { name: "Legacy" }];
  const rows = liveRoster([{ name: "Removed", manual: true }], entries);
  assert.deepEqual(rows, [{ name: "New", manual: true, ...manualRoster }]);
  assert.deepEqual(updatedCpRecord(added, record.url, { removeManual: true }), record);
  assert.equal(manualDetails(record), null);
  assert.equal(manualDetails({ manualRoster: { status: "invalid" } }), null);
});

test("sheet data wins on name collisions and seasonal additions stay outside draws", () => {
  const sheet = [{ name: "IronGates", clan: "Ally", status: "active" }];
  const rows = liveRoster(sheet, [
    { name: " irongates ", manualRoster: { status: "seasonal" } },
    { name: "Season", manualRoster: { status: "seasonal" } },
  ]);
  assert.equal(rows.length, 2);
  assert.equal(rows[0], sheet[0]);
  assert.deepEqual(buildPartyOptions(rows, []).map((p) => p.name), ["IronGates"]);
});
