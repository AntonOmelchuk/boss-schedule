import "./featureAnnouncement.css";

import { ArrowUpRight, Megaphone, X } from "lucide-react";
import { useId } from "react";
import { Link } from "react-router-dom";

import { LANGUAGES } from "../../constants/general";
import useTranslation from "../../hooks/useTranslation";

export default function FeatureAnnouncement({ announcement, onDismiss, mobile, settings }) {
  const { language } = useTranslation();
  const titleId = useId();
  const copy = announcement.copy[language] || announcement.copy[LANGUAGES.EN];

  return (
    <aside
      aria-labelledby={titleId}
      className={`feature-announcement ${mobile ? "feature-announcement--mobile" : ""} ${settings ? "feature-announcement--settings" : ""}`}
      onKeyDown={(event) => {
        if (event.key === "Escape") onDismiss();
      }}
    >
      <div className="flex items-start justify-between gap-4">
        <h2 id={titleId} className="flex items-center gap-2 text-base font-bold text-amber-300">
          <Megaphone size={17} aria-hidden="true" />
          {copy.heading}
        </h2>
        <button type="button" aria-label={copy.close} onClick={onDismiss}
          className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-slate-400
          hover:bg-slate-800 hover:text-white">
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <div className="divide-y divide-slate-700/70">
        {announcement.updates.map((update) => {
          const { title, description, mobileDescription } = update[language] || update[LANGUAGES.EN];
          const Icon = update.icon;
          const label = <><Icon size={16} aria-hidden="true" />{title}</>;
          return (
            <section key={update.id ?? update.path} className="pt-3 pb-3 first:pt-1 last:pb-0">
              <h3 className="flex items-center gap-2 text-sm font-bold text-white">
                {!update.path || (mobile && update.desktopOnly) ? label : (
                  <Link to={update.path} onClick={onDismiss}
                    className="inline-flex items-center gap-2 rounded py-1 text-sky-300 hover:underline">
                    {label}<ArrowUpRight size={15} aria-hidden="true" />
                  </Link>
                )}
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-300">
                {mobile && mobileDescription ? mobileDescription : description}
              </p>
            </section>
          );
        })}
      </div>
    </aside>
  );
}
