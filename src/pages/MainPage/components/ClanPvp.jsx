import "./clanPvp.css";

import swords from "../../../assets/clan-pvp.webp";
import useCurrentTime from "../../../hooks/useCurrentTime";
import useTranslation from "../../../hooks/useTranslation";
import useAppStore from "../../../store/useAppStore";
import { clanPvpProgress, clanPvpWindow } from "../../../utils/clanPvp";

function localPreview() {
  const value = new URLSearchParams(globalThis.location?.search).get("clanPvpPreview");
  if (value && /^(?:[0-9]|[1-5][0-9])$/.test(value)) return { minute: Number(value), since: Date.now() };
}

const local = import.meta.env.DEV ? localPreview() : undefined;

export default function ClanPvp({ preview = local }) {
  const { language } = useTranslation();
  const now = useCurrentTime();
  const config = useAppStore((state) => state.clanPvp);
  if (!preview && !config) return null;
  const { active, remaining, percent } = preview
    ? clanPvpProgress(preview.minute * 60000 + Math.max(0, now - preview.since))
    : clanPvpWindow(now, config.disabled);
  if (!active) return null;
  const clock = new Date(remaining * 1000).toISOString().slice(11, 19);
  return (
    <section className="mx-auto w-full pt-2 pb-1 text-center lg:w-1/2" aria-label="Clan PVP">
      <h2 className="text-xl font-black text-slate-100">Clan <span className="text-rose-400">PVP</span></h2>
      <div className="relative my-14 md:my-20 h-3 rounded-full bg-emerald-500 ring-4 ring-slate-800/70 shadow-lg"
        role="progressbar" aria-label="Clan PVP" aria-valuenow={Math.floor(percent)}>
        <div className="h-full overflow-hidden rounded-full">
          <div className="h-full origin-left bg-linear-to-r from-red-700 to-rose-500
            motion-safe:transition-transform duration-1000 ease-linear"
          style={{ transform: `scaleX(${percent / 100})` }} />
        </div>
        <div className="pvp-glow absolute inset-0 rounded-full bg-linear-to-b from-white/50 to-transparent" />
        <div className="absolute inset-0 grid place-content-center">
          <img src={swords} alt="" className="pvp-swords size-24 md:size-36 max-w-none pointer-events-none" />
        </div>
      </div>
      <div className="flex items-center justify-center gap-2 text-sm text-slate-400">
        {language === "ua" ? "До завершення" : "Ends in"}
        <strong role="timer" className="text-lg tabular-nums text-white">{clock}</strong>
      </div>
    </section>
  );
}
