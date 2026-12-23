import { CalendarDays, ScrollText } from "lucide-react";

import Tab from "../../../../../../components/UI/Tab";
import { FARMED_EPIC_FILTERS, SORT } from "../../../../../../constants/general";

const FILTER_OPTIONS = [
  FARMED_EPIC_FILTERS.ALL,
  FARMED_EPIC_FILTERS.TREASURY,
  FARMED_EPIC_FILTERS.SHARED,
];

const HeaderWithControl = ({
  filteredEvents,
  searchQuery,
  setSearchQuery,
  setFilterStatus,
  filterStatus,
  setSortOrder,
  sortOrder,
}) => {
  const filteredEventsLength = filteredEvents.length;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
      <div>
        <h3 className="text-sm xl:text-lg font-bold text-slate-100 flex items-center">
          <span><ScrollText size="1em" className="inline" /> Epic Bosses Kill History</span>
          <span
            className="text-[10px] md:text-xs xl:text-lg font-semibold px-2 py-0.5
              rounded-full bg-slate-800 text-sky-400 border
              border-slate-700"
          >
            {filteredEventsLength} epic{filteredEventsLength > 1 ? "s" : ""}
          </span>
        </h3>
        <p className="text-xs xl:text-base text-slate-400 mt-0.5">
          Chronological log of farmed alliance epics & loot assignment
        </p>
      </div>

      {/* Sort */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={setSortOrder}
          className="flex flex-1 xl:flex-none items-center gap-1.5 px-3 py-2.5
            rounded-xl bg-slate-950/80 border border-slate-800
            text-xs font-semibold text-slate-300 hover:text-slate-100 hover:border-slate-700 cursor-pointer transition"
          title="Toggle Date Order"
        >
          <span><CalendarDays size="1em" className="inline" /> Date:</span>
          <span className="text-sky-400 font-bold">
            {sortOrder === SORT.DESC ? "Newest First ↓" : "Oldest First ↑"}
          </span>
        </button>
        {/* Search Input */}
        <input
          type="text"
          placeholder="Search boss, CP, date..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2.5 text-xs
          text-slate-200 placeholder-slate-500 focus:outline-none focus:border-sky-500/50 w-full
            sm:w-44 transition"
        />

        {/* Filter Status Buttons */}
        <div className="flex flex-1 xl:flex-none bg-slate-950/80 border border-slate-800 p-1 rounded-xl gap-1">
          {FILTER_OPTIONS.map((filter) => (
            <Tab
              key={filter}
              onClickHandler={() => setFilterStatus(filter)}
              isActive={filterStatus === filter}
              title={filter}
              className="px-3 py-1 flex-1"
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default HeaderWithControl;
