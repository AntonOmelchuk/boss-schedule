import "./clanPvp.css";

import { Swords } from "lucide-react";

import useCurrentTime from "../../../hooks/useCurrentTime";
import useTranslation from "../../../hooks/useTranslation";
import { clanPvpWindow } from "../../../utils/clanPvp";

export default function ClanPvp() {
  const { language } = useTranslation();
  const { active, remaining, percent } = clanPvpWindow(useCurrentTime());
  if (!active) return null;
  const clock = new Date(remaining * 1000).toISOString().slice(11, 19);
  return (
    <section className="mx-auto w-full pt-2 pb-1 text-center lg:w-1/2" aria-label="Clan PVP">
      <h2 className="text-xl font-black text-slate-100">Clan <span className="text-rose-400">PVP</span></h2>
      <div className="relative my-7 h-3 rounded-full bg-emerald-500 ring-4 ring-slate-800/70 shadow-lg"
        role="progressbar" aria-label="Clan PVP" aria-valuenow={Math.floor(percent)}>
        <div className="h-full overflow-hidden rounded-full">
          <div className="h-full origin-left bg-linear-to-r from-red-700 to-rose-500
            motion-safe:transition-transform duration-1000 ease-linear"
          style={{ transform: `scaleX(${percent / 100})` }} />
        </div>
        <div className="pvp-glow absolute inset-0 rounded-full bg-linear-to-b from-white/50 to-transparent" />
        <div className="absolute inset-0 grid place-content-center">
          <div className="pvp-swords rounded-full border border-amber-300/60 bg-slate-950 p-2 shadow-lg">
            <Swords aria-hidden="true" size={40} strokeWidth={1.6} className="text-amber-200" />
          </div>
        </div>
      </div>
      <div className="flex items-center justify-center gap-2 text-sm text-slate-400">
        {language === "ua" ? "До завершення" : "Ends in"}
        <strong role="timer" className="text-lg tabular-nums text-white">{clock}</strong>
      </div>
    </section>
  );
}
