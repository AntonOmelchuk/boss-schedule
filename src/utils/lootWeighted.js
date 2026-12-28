import { partyKey } from "./partySelection.js";

export function weeklyPartyMap(preview) {
  return new Map((preview?.parties ?? []).map((party) => [partyKey(party.name), party]));
}

export function selectedEligible(parties, preview) {
  const weekly = weeklyPartyMap(preview);
  return parties.filter((party) => party.active && !party.custom && weekly.get(partyKey(party.name))?.eligible);
}

export function initialChances(parties, preview) {
  const weekly = weeklyPartyMap(preview);
  const eligible = selectedEligible(parties, preview);
  if (!eligible.length) return new Map();
  const total = eligible.reduce((sum, party) => sum + Number(weekly.get(partyKey(party.name)).points), 0);
  return new Map(eligible.map((party) => {
    const points = Number(weekly.get(partyKey(party.name)).points);
    return [party.id, total > 0 ? 0.4 / eligible.length + 0.6 * points / total : 1 / eligible.length];
  }));
}

export function weightedResults(draw, lots, parties) {
  if (!draw?.weighted || draw.lots.length !== lots.length) throw new Error("Invalid weighted results");
  return draw.lots.map((lot, index) => {
    const winner = parties.find((party) => partyKey(party.name) === partyKey(lot.winner));
    if (!winner) throw new Error("Unknown weighted winner");
    const chance = draw.weighted.rounds[index]?.find((entry) => partyKey(entry.name) === partyKey(lot.winner))?.chance;
    if (!Number.isFinite(chance)) throw new Error("Missing weighted probability");
    return {
      lotId: lots[index].id,
      lotNumber: index + 1,
      items: lots[index].items,
      customText: lots[index].customText,
      winnerPartyId: winner.id,
      winnerPartyName: winner.name,
      winChance: chance,
      mode: "weighted",
      weekStart: draw.weighted.week_start,
      weekEnd: draw.weighted.week_end,
    };
  });
}
