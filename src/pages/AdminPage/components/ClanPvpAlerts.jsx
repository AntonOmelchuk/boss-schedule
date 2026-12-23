import { onValue, ref, set } from "firebase/database";
import { BellOff, Undo2 } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import useCurrentTime from "../../../hooks/useCurrentTime";
import useTranslation from "../../../hooks/useTranslation";
import { db } from "../../../services/firebase";
import { clanPvpWindow, PVP_SKIP_PATH, validPvpDate } from "../../../utils/clanPvp";

export default function ClanPvpAlerts() {
  const { t, language } = useTranslation();
  const ua = language === "ua";
  const now = useCurrentTime(30000);
  const next = new Date(clanPvpWindow(now).next).toISOString().slice(0, 10);
  const [date, setDate] = useState("");
  const [skips, setSkips] = useState(null);
  const [busy, setBusy] = useState(false);
  const selected = date || next;
  const valid = validPvpDate(selected) && selected >= next;
  const dates = Object.keys(skips || {})
    .filter((key) => validPvpDate(key) && key >= next && skips[key] === true).sort();

  useEffect(() => onValue(ref(db, PVP_SKIP_PATH), (snap) => setSkips(snap.val() || {}),
    () => toast.error(t.roster.loadError)), [t.roster.loadError]);

  async function change(day, mute) {
    if (!validPvpDate(day) || busy) return;
    setBusy(true);
    try {
      await set(ref(db, `${PVP_SKIP_PATH}/${day}`), mute ? true : null);
      toast.success(t.admin.holdings.saveSuccess);
    } catch {
      toast.error(t.admin.holdings.saveError);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
      <h2 className="font-bold text-white">Clan PVP · {ua ? "Пн–Сб" : "Mon–Sat"} · 19:00–20:00 UTC</h2>
      <p className="text-sm text-slate-400">{ua
        ? "Skip вимикає лише нагадування Discord за обрану дату. Збережіть до 18:29 UTC. Таймер залишається на сайті."
        : "Skip mutes only the Discord reminder for this date. Save before 18:29 UTC. The timer stays visible."}</p>
      <div className="flex flex-wrap gap-2">
        <input type="date" aria-label={ua ? "Дата UTC" : "UTC date"} value={selected} min={next}
          onChange={(e) => setDate(e.target.value)} className="rounded-xl border border-slate-700 bg-slate-950 p-2" />
        <button type="button" onClick={() => change(selected, true)}
          disabled={!valid || !skips || busy || skips[selected] === true}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-amber-400/10 px-4 py-3 text-amber-300
            hover:bg-amber-400/20 disabled:cursor-default disabled:opacity-40"><BellOff size={16} /> Skip</button>
      </div>
      {!valid && <p className="text-sm text-amber-300">{ua ? "Оберіть дату з Пн до Сб." : "Select Mon–Sat."}</p>}
      <div className="flex flex-wrap gap-2">
        {dates.map((day) => (
          <button key={day} type="button" disabled={busy} onClick={() => change(day, false)}
            className="flex cursor-pointer items-center gap-2 rounded-lg bg-slate-800 p-2 text-sm text-slate-200">
            {day} <Undo2 size={14} /> {ua ? "Відновити" : "Restore"}
          </button>
        ))}
      </div>
    </section>
  );
}
