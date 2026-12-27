import { useId } from "react";
import { useShallow } from "zustand/shallow";

import useTranslation from "../../hooks/useTranslation";
import useAppStore from "../../store/useAppStore";

const SLIDER_VALUES = [5, 15, 30, 45, 60];
const MIN_LEAD_TIME = SLIDER_VALUES[0];
const MAX_LEAD_TIME = SLIDER_VALUES.at(-1);
const LEAD_TIME_STEP = 5;

const AlertsSlider = () => {
  const { defaultLeadTime, setDefaultLeadTime } = useAppStore(
    useShallow((state) => ({
      defaultLeadTime: state.defaultLeadTime,
      setDefaultLeadTime: state.setDefaultLeadTime,
    })),
  );
  const { t } = useTranslation();
  const inputId = useId();
  const descriptionId = useId();
  const displayValue = `${defaultLeadTime} ${t.minutesShort || "хв"}`;

  return (
    <div className="space-y-3 border-t border-slate-800/80 pt-4">
      <div className="flex justify-between items-center">
        <label htmlFor={inputId} className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
          {t.pushLeadTimeLabel}
        </label>
        <span
          className="text-sm font-black text-amber-400 bg-amber-500/10 border border-amber-500/20
            px-2.5 py-1 rounded-lg"
        >
          {displayValue}
        </span>
      </div>

      <p id={descriptionId} className="text-xs text-slate-400 leading-relaxed">
        {t.pushLeadTimeDesc}
      </p>

      {/* Range Slider Control */}
      <div className="lead-time-slider pt-2">
        <input
          id={inputId}
          type="range"
          min={MIN_LEAD_TIME}
          max={MAX_LEAD_TIME}
          step={LEAD_TIME_STEP}
          aria-describedby={descriptionId}
          aria-valuetext={displayValue}
          value={defaultLeadTime}
          onChange={(e) => setDefaultLeadTime(Number(e.target.value))}
          className="lead-time-range block h-7 w-full cursor-pointer appearance-none rounded-lg bg-transparent
            focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/30"
        />

        {/* Ticks Label */}
        <div aria-hidden="true" className="lead-time-ticks relative mt-1 h-4 text-[10px] font-bold text-slate-400">
          {SLIDER_VALUES.map((item) => (
            <span
              key={item}
              className="absolute -translate-x-1/2"
              style={{ left: `${(item - MIN_LEAD_TIME) / (MAX_LEAD_TIME - MIN_LEAD_TIME) * 100}%` }}
            >
              {item}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AlertsSlider;
