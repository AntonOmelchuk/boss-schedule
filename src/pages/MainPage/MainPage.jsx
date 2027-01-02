import { Calendar, LayoutGrid } from "lucide-react";
import { useState } from "react";

import AllEventsItemSkeleton from "../../components/skeletons/AllEventsItemSkeleton";
import MainBlockSkeleton from "../../components/skeletons/MainBlockSkeleton";
import Switch from "../../components/UI/Switch";
import { RESPAWN_DATA_VIEW } from "../../constants/general";
import useMediaQuery from "../../hooks/useMediaQuery";
import useTranslation from "../../hooks/useTranslation";
import useAppStore from "../../store/useAppStore";
import AllEvents from "./components/AllEvents/AllEvents";
import CalendarView from "./components/CalendarView/CalendarView";
import ClanPvp from "./components/ClanPvp";
import EventDetailsDialog from "./components/EventDetailsDialog";
import MainBlock from "./components/MainBlock/MainBlock";

const MainPage = () => {
  const { t } = useTranslation();
  const canShowCalendar = useMediaQuery("(min-width: 1800px)");

  const isRespawnLoading = useAppStore((state) => state.isRespawnLoading);

  const events = useAppStore((state) => state.events);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const detail = selectedEvent && (events.find((event) => event.id === selectedEvent.id) || selectedEvent);

  const [viewMode, setViewMode] = useState(RESPAWN_DATA_VIEW.GRID);

  const toggleViewMode = () => {
    setViewMode((prev) =>
      prev === RESPAWN_DATA_VIEW.GRID
        ? RESPAWN_DATA_VIEW.CALENDAR
        : RESPAWN_DATA_VIEW.GRID,
    );
  };

  return (
    <div id="clan-pvp" className="mx-auto px-2 sm:px-4 md:space-y-6">
      <ClanPvp />
      {isRespawnLoading ? <MainBlockSkeleton /> : <MainBlock onDetails={setSelectedEvent} />}

      <div className="flex flex-wrap items-center justify-between gap-3 md:pt-2">
        {canShowCalendar && (
          <Switch
            isActive={viewMode === RESPAWN_DATA_VIEW.GRID}
            onClick={toggleViewMode}
            firstItem={
              <>
                <LayoutGrid className="w-4 h-4" />
                <span className="uppercase">{t.grid}</span>
              </>
            }
            secondItem={
              <>
                <Calendar className="w-4 h-4" />
                <span className="uppercase">{t.calendar}</span>
              </>
            }
          />
        )}
      </div>

      {isRespawnLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <AllEventsItemSkeleton key={i} />
          ))}
        </div>
      ) : !canShowCalendar || viewMode === RESPAWN_DATA_VIEW.GRID ? (
        <AllEvents onDetails={setSelectedEvent} />
      ) : (
        <CalendarView onDetails={setSelectedEvent} />
      )}
      {detail && <EventDetailsDialog event={detail} onClose={() => setSelectedEvent(null)} />}
    </div>
  );
};

export default MainPage;

