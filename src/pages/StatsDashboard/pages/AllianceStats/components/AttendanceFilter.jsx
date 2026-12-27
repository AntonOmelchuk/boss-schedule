import { CalendarDays } from "lucide-react";

import { LANGUAGES } from "../../../../../constants/general";
import useTranslation from "../../../../../hooks/useTranslation";
import { PERIODS } from "../../../../../utils/partyAttendance";

const AttendanceFilter = ({ data, onChange, note }) => {
  const { t, language } = useTranslation();
  const labels = t.attendancePeriod;
  const { available, period, start, end } = data;
  const formatter = new Intl.DateTimeFormat(language === LANGUAGES.UA ? "uk-UA" : "en-GB", {
    timeZone: "UTC", day: "numeric", month: "short", year: "numeric",
  });

  return (
    <section className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="flex items-center gap-2 font-semibold text-slate-100">
          <CalendarDays size={18} className="text-sky-400" />
          {labels.title}
          {start && (
            <span className="text-xs font-normal text-sky-300">
              {formatter.formatRange(new Date(start), new Date(end))} UTC
            </span>
          )}
        </h2>
        <p className="mt-1 text-xs text-slate-400">{available ? note || labels.note : labels.unavailable}</p>
      </div>
      <div role="group" aria-label={labels.title}
        className="grid w-full grid-cols-4 gap-1 rounded-xl border border-slate-800 bg-slate-950 p-1 sm:w-auto">
        {PERIODS.map((days) => (
          <button
            key={days}
            type="button"
            aria-pressed={days === period}
            disabled={!available && days !== 0}
            onClick={() => onChange(days)}
            className="min-h-10 cursor-pointer rounded-lg px-1 text-xs font-semibold text-slate-400 transition
              hover:text-sky-300 aria-pressed:bg-sky-400/15 aria-pressed:text-sky-300 disabled:opacity-40
              disabled:cursor-not-allowed sm:px-4 sm:text-sm"
          >
            {days ? `${days} ${labels.days}` : labels.all}
          </button>
        ))}
      </div>
    </section>
  );
};

export default AttendanceFilter;
