import { useEffect, useState } from "react";

import { fetchAllianceParties } from "../../services/allianceRoster";
import { buildPartyOptions, customParty } from "../../utils/partySelection";

export default function useTournamentParties() {
  const [parties, setParties] = useState([]);
  const [status, setStatus] = useState("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const request = new AbortController();
    fetchAllianceParties(request.signal)
      .then((roster) => {
        if (request.signal.aborted) return;
        setParties((previous) => buildPartyOptions(roster, previous, { selectNew: false }));
        setStatus("ready");
      })
      .catch(() => {
        if (!request.signal.aborted) setStatus("error");
      });
    return () => request.abort();
  }, [attempt]);

  function retry() {
    setStatus("loading");
    setAttempt((value) => value + 1);
  }

  function addParty(name) {
    const party = customParty(name, parties);
    if (!party) return false;
    setParties((previous) => [party, ...previous]);
    return true;
  }

  function removeParty(id) {
    setParties((previous) => previous.filter((party) => !party.custom || party.id !== id));
  }

  function select(active, id) {
    setParties((previous) => previous.map((party) =>
      !id || party.id === id ? { ...party, active } : party,
    ));
  }

  return { parties, status, retry, addParty, removeParty, select };
}
