import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import useTranslation from "../../../../../../hooks/useTranslation";
import { isMyParty } from "../../../../../../utils/partyAttendance";
import CustomTooltip from "./CustomTooltip";

const CPConsistencyMatrix = ({ matrixData, mine }) => {
  const { t } = useTranslation();
  if (!matrixData.length) return null;

  const chartHeight = Math.max(400, matrixData.length * 32);

  return (
    <div
      className="w-full mt-16 bg-slate-900/30 backdrop-blur-md border border-slate-800
      rounded-2xl p-6 shadow-xl flex flex-col gap-4"
    >
      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-bold text-slate-100 tracking-wide">
            {t.cpConsistencyMatrix.title}
          </h2>
          <span
            className="text-sm uppercase font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10
           text-emerald-400 border border-emerald-500/20"
          >
            {t.cpConsistencyMatrix.badge}
          </span>
        </div>
        <p className="text-3 text-slate-400 mt-1">
          {t.cpConsistencyMatrix.subtitle}
        </p>
      </div>

      <div className="w-full" style={{ height: `${chartHeight}px` }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            layout="vertical"
            data={matrixData}
            margin={{ top: 10, right: 30, left: 40, bottom: 10 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#334155"
              opacity={0.4}
              horizontal={false}
            />

            <XAxis
              type="number"
              domain={[0, 100]}
              unit="%"
              stroke="#94a3b8"
              tick={{ fontSize: 12 }}
            />

            <YAxis
              type="category"
              dataKey="cpName"
              stroke="#94a3b8"
              tick={{ fontSize: 12 }}
              width={100}
              interval={0}
            />

            <Tooltip
              wrapperStyle={{ outline: "none" }}
              content={<CustomTooltip />}
            />

            <Bar
              dataKey="attendanceRate"
              name={t.cpConsistencyMatrix.attendanceRateName}
              radius={[0, 4, 4, 0]}
              barSize={20}
            >
              {matrixData.map((entry, index) => {
                // Dynamic color depends on activity:
                // > 80% — green, 50-80% — blue, < 50% — red/orange
                let color = "#f87171"; // Red
                if (entry.attendanceRate >= 80)
                  color = "#34d399"; // Green
                else if (entry.attendanceRate >= 50) color = "#38bdf8"; // Blue

                return (
                  <Cell key={`cell-${index}`} fill={isMyParty(entry.cpName, mine) ? "#fbbf24" : color} opacity={0.8} />
                );
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default CPConsistencyMatrix;
