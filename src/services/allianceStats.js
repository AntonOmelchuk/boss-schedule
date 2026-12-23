export const fetchAllianceStats = async (baseUrl) => {
  const read = async (path) => {
    const response = await fetch(`${baseUrl}/api/${path}`);
    if (!response.ok) throw new Error("Failed to fetch analytics data from backend");
    return response.json();
  };

  const [stats, timeline] = await Promise.all([read("cp-stats"), read("timeline")]);
  // Older API deployments still serve the summary separately.
  const summaryData = timeline.summary ?? (await read("summary")).data;
  return { statsData: stats.data, timelineData: timeline.data, summaryData };
};
