import assert from "node:assert/strict";
import { test } from "node:test";

import { initialChances, selectedEligible, weightedResults } from "../src/utils/lootWeighted.js";

const parties = [
  {id: "cp:alpha", name:"Alpha", active:true},
  {id: "cp:beta", name:"Beta", active:true},
  {id: "cp:gamma", name:"Gamma", active:true},
  {id: "custom:extra", name:"Extra", active:true, custom:true},
];
const preview = {parties: [
  {name:"Alpha", points:"100", eligible:true},
  {name:"Beta", points:"25", eligible:true},
  {name:"Gamma", points:"24", eligible:false},
]};
test("weighted selection excludes insufficient and missing CPs, including custom parties", () => {
  assert.deepEqual(selectedEligible(parties,preview).map(p=>p.name), ["Alpha","Beta"]);
  const chances=initialChances(parties,preview);
  assert.ok(Math.abs(chances.get("cp:alpha")-0.68)<1e-9);
  assert.ok(Math.abs(chances.get("cp:beta")-0.32)<1e-9);
  assert.equal(chances.has("cp:gamma"),false);
  assert.equal(initialChances(parties.map(p=>({...p,active:p.name==="Beta"})),preview).get("cp:beta"),1);
});
test("server result is mapped to immutable displayed lot with artwork and its actual chance", () => {
  const items=[{name:"Ring",count:1,icon:"image"}];
  const lots=[{id:"lot1",items,customText:""}];
  const draw={lots:[{winner:"Beta"}],weighted:{week_start:"2026-12-22",week_end:"2026-12-29",
    rounds:[[{name:"Beta",chance:0.32}]]}};
  const [result]=weightedResults(draw,lots,parties);
  assert.equal(result.winChance,0.32);
  assert.equal(result.winnerPartyId,"cp:beta");
  assert.deepEqual(result.items,items);
});
