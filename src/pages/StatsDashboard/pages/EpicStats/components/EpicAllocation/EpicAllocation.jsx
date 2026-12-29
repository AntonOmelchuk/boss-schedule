import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { EPIC_COLORS, SORT } from "../../../../../../constants/general";
import useTranslation from "../../../../../../hooks/useTranslation";
import useAppStore from "../../../../../../store/useAppStore";
import { epicAllocationWidth } from "../../../../../../utils/epicCharts";
import { shuffleArray } from "../../../../../../utils/general";
import CustomTooltip from "./CustomTooltip";
import EpicPrices from "./EpicPrices";
import SortTabs from "./SortTabs";

const DEFAULT_EPIC_PRICES = {
  Antharas: 110,
  Baium: 100,
  Core: 7,
  Frintezza: 72,
  Orfen: 15,
  QueenAnt: 45,
  Valakas: 200,
  Zaken: 50,
};

const EpicAllocation = () => {
  const epicData = useAppStore((state) => state.epicData);
  const [sortBy, setSortBy] = useState(SORT.EPICS_COUNT);
  const [isPricesHovered, setIsPricesHovered] = useState(false);

  const { language } = useTranslation();
  const scrollLabel = language === "ua" ? "Епіки за КП — горизонтальне прокручування"
    : "Epic items per CP — horizontal scrolling";
  const valueLabel = "Total Value (GB)";

  const epicPrices = useMemo(() => {
    return epicData?.prices && Object.keys(epicData.prices).length > 0
      ? epicData.prices
      : DEFAULT_EPIC_PRICES;
  }, [epicData]);

  // Format cp_distribution for Stacked Bar Chart
  const { chartData, uniqueEpics } = useMemo(() => {
    if (!epicData?.cp_distribution) return { chartData: [], uniqueEpics: [] };

    const epicsSet = new Set();
    const data = epicData.cp_distribution.map((cp) => {
      const row = {
        cp_name: cp.cp_name,
        total: cp.total_epics,
        totalGB: cp.total_gb,
      };
      Object.entries(cp.epics_count_by_type).forEach(([epic, count]) => {
        row[epic] = count;
        epicsSet.add(epic);
      });
      return row;
    });

    // Sort logic
    let sortedData = [...data];
    if (sortBy === SORT.EPICS_COUNT) {
      sortedData.sort((a, b) => a.total - b.total);
    } else if (sortBy === SORT.VALUE_GB) {
      sortedData.sort((a, b) => a.totalGB - b.totalGB);
    } else if (sortBy === SORT.RANDOM) {
      sortedData = shuffleArray(sortedData);
    }

    return { chartData: sortedData, uniqueEpics: Array.from(epicsSet) };
  }, [epicData, sortBy]);

  return (
    <div
      className="bg-slate-900/40 backdrop-blur-md border border-slate-800
        rounded-2xl p-6 shadow-xl flex min-w-0 flex-col gap-4 relative"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 z-20">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-xl font-bold text-slate-100">
            Epic Items Received per CP
          </h3>
          <EpicPrices
            epicPrices={epicPrices}
            isPricesHovered={isPricesHovered}
            setIsPricesHovered={setIsPricesHovered}
          />
        </div>
        <SortTabs setSortBy={setSortBy} sortBy={sortBy} />
      </div>

      {/* CHART CONTAINER */}
      <div
        className="w-full min-w-0 overflow-x-auto overscroll-x-contain focus-visible:outline-sky-400
          [scrollbar-color:#475569_#0f172a]"
        role="region"
        aria-label={scrollLabel}
        tabIndex={0}
      >
        <div className="h-[420px] w-full" style={{ minWidth: epicAllocationWidth(chartData.length) }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              barCategoryGap="25%"
              margin={{ top: 20, right: 30, left: 12, bottom: 8 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#334155"
                opacity={0.9}
                vertical={true}
                horizontal={true}
              />
              <XAxis
                dataKey="cp_name"
                stroke="#94a3b8"
                tick={{ fontSize: 12 }}
                interval={0}
                angle={-45}
                textAnchor="end"
                tickMargin={8}
                height={100}
              />
              <YAxis
                yAxisId="left"
                stroke="#F0F0F0"
                tick={{ fontSize: 14 }}
                allowDecimals={false}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                stroke="#6A6E73"
                tick={{ fontSize: 14 }}
                unit=" GB"
              />

              <Tooltip
                wrapperStyle={{ outline: "none" }}
                content={<CustomTooltip />}
              />

              {uniqueEpics.map((epic) => (
                <Bar
                  key={epic}
                  name={epic}
                  yAxisId="left"
                  dataKey={epic}
                  maxBarSize={30}
                  stackId="epics"
                  fill={EPIC_COLORS[epic] || "#94a3b8"}
                  radius={[2, 2, 0, 0]}
                />
              ))}
              <Bar
                yAxisId="right"
                dataKey="totalGB"
                name={valueLabel}
                stackId="value"
                fill="#6A6E73"
                maxBarSize={30}
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <ul className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs text-slate-300">
        {[...uniqueEpics.map((epic) => [epic, EPIC_COLORS[epic] || "#94a3b8"]),
          [valueLabel, "#6A6E73"]].map(([label, color]) => (
          <li key={label} className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-2.5 rounded-sm" style={{ backgroundColor: color }} />
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default EpicAllocation;
