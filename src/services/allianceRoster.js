import { BASE_URL } from "../constants/general";

export async function fetchAllianceParties(signal) {
  const response = await fetch(`${BASE_URL}/api/alliance/parties`, { signal });
  if (!response.ok) throw new Error("Roster unavailable");
  const rows = await response.json();
  if (!Array.isArray(rows) || !rows.some((row) => row.status === "active")) {
    throw new Error("Missing active CPs");
  }
  return rows;
}
