import { useEffect, useState } from "react";

import { fetchAllianceParties } from "../services/allianceRoster";

export default function useAllianceParties() {
  const [parties, setParties] = useState(null);
  useEffect(() => {
    const request = new AbortController();
    fetchAllianceParties(request.signal)
      .then((rows) => { if (!request.signal.aborted) setParties(rows); })
      .catch(() => { if (!request.signal.aborted) setParties([]); });
    return () => request.abort();
  }, []);
  return parties;
}
