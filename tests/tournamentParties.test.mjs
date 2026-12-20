import assert from "node:assert/strict";
import { test } from "node:test";

import { buildPartyOptions, customParty } from "../src/utils/partySelection.js";
import {
  formatSingleMatchesForGLoot, generateRoundRobin, generateSingleElimination,
} from "../src/utils/tournamentGenerator.js";

const prepare = (rows, previous = []) => buildPartyOptions(rows, previous, { selectNew: false });
const roster = [
  { name: "IronGates", status: "active" },
  { name: " irongates ", status: "active" },
  { name: "Valhalla", status: "seasonal" },
  { name: "Meow", status: "active", clan: "" },
  { name: "Old", status: "inactive" },
];

test("tournament setup offers unique active CPs without preselecting them", () => {
  const options = prepare(roster);
  assert.deepEqual(options.map(({ name, active }) => [name, active]), [["IronGates", false], ["Meow", false]]);
  assert.equal(customParty(" IRONGATES ", options), null);
  assert.equal(customParty("x".repeat(129), options), null);
});

test("retry keeps manually selected teams and promotes matches to official names once", () => {
  const manual = [customParty(" irongates ", []), customParty(" Team One ", [])];
  const options = prepare(roster, manual);
  assert.deepEqual(options.filter((p) => p.active).map((p) => p.name), ["IronGates", "Team One"]);
  assert.equal(options.filter((p) => p.custom).length, 1);
  assert.equal(customParty("team ONE", options), null);
  assert.equal(prepare(roster).some((p) => p.custom), false);
});

test("both tournament formats accept manual CPs and distinguish their names from empty slots", () => {
  const teams = ["IronGates", "TBD", "BYE"];
  const league = generateRoundRobin(teams);
  assert.equal(league.matches.length, 3);
  assert.deepEqual(new Set(league.matches.flatMap((m) => [m.team1, m.team2])), new Set(teams));
  const bracket = formatSingleMatchesForGLoot(generateSingleElimination(teams).matches);
  const firstRound = bracket.slice(0, 2).flatMap((match) => match.participants);
  const entrants = firstRound.filter((p) => p.status !== "WALK_OVER");
  assert.deepEqual(new Set(entrants.map((p) => p.name)), new Set(teams));
  assert.equal(entrants.length, 3);
});
