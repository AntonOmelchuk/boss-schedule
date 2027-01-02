import { useId } from "react";

import useContentBadgePreference from "../../hooks/useContentBadgePreference";
import useTranslation from "../../hooks/useTranslation";
import { badgePreferenceEnabled, contentBadgePreference } from "../../utils/contentBadgePreference";

export default function ContentBadgeToggle() {
  const { t } = useTranslation();
  const enabled = badgePreferenceEnabled(useContentBadgePreference());
  const labelId = useId();
  const descriptionId = useId();

  return (
    <div className="space-y-2 border-t border-slate-800/80 pt-4">
      <div className="flex items-center justify-between gap-3">
        <span id={labelId} className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          {t.contentBadgesLabel}
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          aria-labelledby={labelId}
          aria-describedby={descriptionId}
          onClick={() => contentBadgePreference.setEnabled(!enabled)}
          className="flex min-h-11 shrink-0 cursor-pointer items-center rounded-lg px-1
            focus-visible:outline-2 focus-visible:outline-sky-300"
        >
          <span aria-hidden="true"
            className={`flex h-7 w-12 items-center rounded-full p-1 transition-colors
              ${enabled ? "bg-amber-500" : "bg-slate-700"}`}>
            <span className={`size-5 rounded-full shadow transition-transform
              ${enabled ? "translate-x-5 bg-slate-950" : "bg-slate-200"}`} />
          </span>
        </button>
      </div>
      <p id={descriptionId} className="text-xs leading-relaxed text-slate-400">
        {t.contentBadgesDesc}
      </p>
    </div>
  );
}
