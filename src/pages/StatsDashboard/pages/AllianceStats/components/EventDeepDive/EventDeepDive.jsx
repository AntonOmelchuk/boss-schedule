import { Microscope } from "lucide-react";
import { lazy, useMemo } from "react";

import NativeSelect from "../../../../../../components/UI/NativeSelect";
import { BREAKPOINTS } from "../../../../../../constants/general";
import useMediaQuery from "../../../../../../hooks/useMediaQuery";
import useTranslation from "../../../../../../hooks/useTranslation";
import HeaderList from "../HeaderList/HeaderList";
import CPList from "./CPList";
import KeyMetrics from "./KeyMetrics";

const CustomTreemap = lazy(() => import("./CustomTreemap"));

const EventDeepDive = ({ rawTimeline, selectedIndex, onSelectEvent }) => {
  const { t } = useTranslation();

  const isDesktop = useMediaQuery(BREAKPOINTS.IS_DESKTOP);
  const index = rawTimeline[selectedIndex] ? selectedIndex : rawTimeline.length - 1;
  const currentEvent = rawTimeline[index];

  // Format data for chart
  const cpBreakdown = useMemo(() => {
    if (!currentEvent) return [];
    const systemKeys = ["date", "action", "event_label", "total_players"];

    return Object.keys(currentEvent)
      .filter(
        (key) => !systemKeys.includes(key) && Number(currentEvent[key]) > 0,
      )
      .map((cpName) => ({
        name: cpName,
        value: Number(currentEvent[cpName]),
      }))
      .sort((a, b) => b.value - a.value);
  }, [currentEvent]);

  if (!rawTimeline.length || !currentEvent) return null;

  const totalPlayers = Number(currentEvent.total_players) || 0;
  const topCP = cpBreakdown[0];

  return (
    <div
      className="w-full mt-16 bg-slate-900/30 backdrop-blur-md border border-slate-800
        rounded-2xl p-3 md:p-6 shadow-xl flex flex-col gap-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <HeaderList
          icon={<Microscope size="1em" className="inline" />}
          title={t.eventDeepDive.title}
          text={t.eventDeepDive.subtitle}
        />

        {/* Dropdown */}
        <NativeSelect
          aria-label={t.eventDeepDive.title} name="event-deep-dive"
          value={index}
          onChange={(e) => onSelectEvent(Number(e.target.value))}
          className="bg-slate-900/40 border border-slate-700 text-slate-200 text-sm rounded-xl px-4 py-2
            focus:outline-none focus:border-sky-500 transition cursor-pointer"
        >
          {rawTimeline.map((item, i) => (
            <option key={i} value={i}>
              {item.event_label}
            </option>
          ))}
        </NativeSelect>
      </div>

      {/* Main grid — 12-cells */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* 1. Key Metrics */}
        <KeyMetrics
          topCP={topCP}
          totalPlayers={totalPlayers}
          currentEvent={currentEvent}
        />

        {isDesktop && <CustomTreemap cpBreakdown={cpBreakdown} />}
        <CPList cpBreakdown={cpBreakdown} totalPlayers={totalPlayers} />
      </div>
    </div>
  );
};

export default EventDeepDive;
