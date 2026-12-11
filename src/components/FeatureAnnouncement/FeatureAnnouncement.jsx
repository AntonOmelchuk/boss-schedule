import "./featureAnnouncement.css";

import { Megaphone, X } from "lucide-react";
import { useId } from "react";
import { Link } from "react-router-dom";

import { LANGUAGES } from "../../constants/general";
import useTranslation from "../../hooks/useTranslation";

export default function FeatureAnnouncement({ announcement, onDismiss, mobile }) {
  const { language } = useTranslation();
  const titleId = useId();
  const copy = announcement.copy[language] || announcement.copy[LANGUAGES.EN];

  return (
    <aside
      aria-labelledby={titleId}
      className={`feature-announcement ${mobile ? "feature-announcement--mobile" : ""}`}
      onKeyDown={(event) => {
        if (event.key === "Escape") onDismiss();
      }}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-xs font-semibold text-amber-300">
            <Megaphone size={14} aria-hidden="true" />
            <span>{copy.heading}</span>
          </p>
          <h2 id={titleId} className="mt-1 text-lg font-bold text-white">{copy.title}</h2>
        </div>
        <button type="button" aria-label={copy.close} onClick={onDismiss}
          className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-slate-400
          hover:bg-slate-800 hover:text-white">
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-slate-300">{copy.description}</p>
      <Link to={announcement.path} onClick={onDismiss}
        className="mt-3 inline-flex rounded-lg bg-amber-300 px-3 py-2 text-sm font-semibold
        text-slate-950 hover:bg-amber-200">
        {copy.action}
      </Link>
    </aside>
  );
}
