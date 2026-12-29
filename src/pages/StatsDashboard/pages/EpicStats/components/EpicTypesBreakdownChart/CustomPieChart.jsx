import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import { BREAKPOINTS } from "../../../../../../constants/general";
import useMediaQuery from "../../../../../../hooks/useMediaQuery";
import CustomLabel from "./CustomLabel";
import CustomPieTooltip from "./CustomTooltip";

const CustomPieChart = ({ chartData, totalFarmed }) => {
  const isDesktop = useMediaQuery(BREAKPOINTS.IS_DESKTOP);

  return (
    <div className="w-full min-w-0 min-[1280px]:w-1/2 flex flex-1 xl:flex-none flex-col items-center">
      <h3 className="text-base font-bold text-slate-100 mb-2 self-start">
        Epic Bosses Share (%)
      </h3>
      <p className="text-xs min-[1800px]:text-base text-slate-400 mb-4 self-start">
        Distribution ratio of all farmed epic items
      </p>

      <div className="w-full h-64 sm:h-75 relative">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={isDesktop ? 90 : "55%"}
              outerRadius={isDesktop ? 140 : "92%"}
              paddingAngle={3}
              stroke="none"
              label={isDesktop ? <CustomLabel /> : false}
              labelLine={isDesktop ? { stroke: "#475569", strokeWidth: 1.5 } : false}
            >
              {chartData.map((entry) => (
                <Cell key={entry.name} fill={entry.fill} />
              ))}
            </Pie>
            <Tooltip
              wrapperStyle={{ zIndex: 100 }}
              content={<CustomPieTooltip />}
            />
          </PieChart>
        </ResponsiveContainer>

        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-2xl xl:text-3xl font-extrabold text-slate-100">
            {totalFarmed}
          </span>
          <span className="text-[10px] xl:text-base text-slate-400 font-medium uppercase tracking-wider">
            Total Epics
          </span>
        </div>
      </div>
      {!isDesktop && (
        <ul className="grid w-full grid-cols-2 gap-x-3 gap-y-2 pt-3 text-xs sm:text-sm">
          {chartData.map(({ name, fill, value }) => (
            <li key={name} className="flex min-w-0 items-center gap-2">
              <span aria-hidden="true" className="size-2.5 shrink-0 rounded-sm" style={{ backgroundColor: fill }} />
              <span className="min-w-0 flex-1 font-medium text-slate-300 wrap-anywhere">{name}</span>
              <span className="shrink-0 font-semibold text-slate-100 tabular-nums">{value}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default CustomPieChart;
