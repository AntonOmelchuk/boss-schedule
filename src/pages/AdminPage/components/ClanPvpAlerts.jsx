import { ref, set } from "firebase/database";
import { BellOff, CalendarOff, Undo2 } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";

import useCurrentTime from "../../../hooks/useCurrentTime";
import useTranslation from "../../../hooks/useTranslation";
import { db } from "../../../services/firebase";
import useAppStore from "../../../store/useAppStore";
import { CLAN_PVP_PATH, clanPvpWindow, utcDay, validPvpDate } from "../../../utils/clanPvp";

export default function ClanPvpAlerts() {
  const { t, language } = useTranslation();
  const ua = language === "ua";
  const now = useCurrentTime(30000);
  const config = useAppStore((state) => state.clanPvp);
  const { next, active } = clanPvpWindow(now);
  // Even a cancelled regroup can be restored during its original hour.
  const first = utcDay(active ? now : next);
  const [date, setDate] = useState("");
  const [busy, setBusy] = useState(false);
  const selected = date || first;
  const valid = validPvpDate(selected) && selected >= first;
  const actions = [
    { key: "skips", title: "Skip", Icon: BellOff, color: "bg-amber-400/10 text-amber-300" },
    { key: "disabled", title: "Disable", Icon: CalendarOff, color: "bg-rose-400/10 text-rose-300" },
  ];

  async function change(key, day, value) {
    if (!validPvpDate(day) || day < first || busy || !config) return;
    setBusy(true);
    try {
      await set(ref(db, `${CLAN_PVP_PATH}/${key}/${day}`), value);
      toast.success(t.admin.holdings.saveSuccess);
    } catch {
      toast.error(t.admin.holdings.saveError);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
      <h2 className="font-bold text-white">Clan PVP · {ua ? "Пн–Пт" : "Mon–Fri"} · 19:00–20:00 UTC</h2>
      <p className="text-sm text-slate-400">{ua
        ? "Skip вимикає лише Discord-алерт. Disable приховує подію й таймер та вимикає Discord і PWA на обрану дату."
        : "Skip mutes only Discord. Disable hides the event and timer and mutes Discord and PWA for that date."}
      {" "}{ua ? "Для Discord збережіть до 18:29 UTC." : "For Discord, save before 18:29 UTC."}</p>
      <div className="flex flex-wrap gap-2">
        <input type="date" aria-label={ua ? "Дата UTC" : "UTC date"} value={selected} min={first}
          onChange={(e) => setDate(e.target.value)} className="rounded-xl border border-slate-700 bg-slate-950 p-2" />
        {actions.map(({ key, title, Icon, color }) => (
          <button key={key} type="button" onClick={() => change(key, selected, true)}
            disabled={!valid || !config || busy || config[key]?.[selected] || config.disabled?.[selected]}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-3 hover:brightness-125
              disabled:cursor-default disabled:opacity-40 ${color}`}>
            <Icon size={16} /> {title}
          </button>
        ))}
      </div>
      {!valid && <p className="text-sm text-amber-300">{ua ? "Оберіть дату з Пн до Пт." : "Select Mon–Fri."}</p>}
      <div className="flex flex-wrap gap-2">
        {actions.map(({ key, title, color }) => Object.keys(config?.[key] || {})
          .filter((day) => validPvpDate(day) && day >= first && config[key][day] === true).sort()
          .map((day) => (
            <button key={key + day} type="button" disabled={busy} onClick={() => change(key, day, null)}
              className={`flex cursor-pointer items-center gap-2 rounded-lg p-2 text-sm ${color}`}>
              {day} · {title} <Undo2 size={14} /> {ua ? "Відновити" : "Restore"}
            </button>
          )))}
      </div>
    </section>
  );
}
