const DAY = 86400000;

export function filterDiagnostics(rows, filters, now = Date.now()) {
  const cutoff = Math.floor(now / DAY) - (filters.period === "day" ? 0 : 6);
  return rows.filter((row) =>
    row.day >= cutoff &&
    (filters.level === "all" || row.level === filters.level) &&
    (filters.source === "all" || row.source === filters.source) &&
    (filters.service === "all" || row.service === filters.service)
  );
}

export function diagnosticTotals(rows) {
  return rows.reduce((totals, row) => ({
    ...totals,
    [row.level]: (totals[row.level] || 0) + row.count,
    total: totals.total + row.count,
  }), { WARNING: 0, ERROR: 0, CRITICAL: 0, total: 0 });
}
