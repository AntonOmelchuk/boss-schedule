// Older API snapshots may contain repeated CP rows. Pick the first source row
// before either mode sorts or filters so the roster has a stable CP identity.
export function dkpLeaderboardRows(rows, byRatio) {
  const seen = new Set();
  const unique = rows.filter(({ cp_name }) => {
    const key = cp_name?.trim().toLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return unique
    .filter(({ points }) => points > (byRatio ? 150 : 0))
    .sort((a, b) => byRatio
      ? (a.gb_pts_ratio ?? 0) - (b.gb_pts_ratio ?? 0)
      : b.points - a.points);
}
