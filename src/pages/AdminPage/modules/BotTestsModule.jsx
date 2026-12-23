import { getAuth } from "firebase/auth";
import { onValue, ref, serverTimestamp, set } from "firebase/database";
import { ExternalLink, Send } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import useTranslation from "../../../hooks/useTranslation";
import { getDiscordSession } from "../../../services/discordSession";
import { db } from "../../../services/firebase";
import useAuthStore from "../../../store/useAuthStore";
import { hallLocation } from "../../../utils/clanHall";
import { dateToUtcInputString, utcInputStringToSeconds } from "../../../utils/respawnHelper";
import ClanPvp from "../../MainPage/components/ClanPvp";
import EventSelect from "../components/EventSelect";

const clanPvp = { event: "Clan PVP", category: "clan-events", type: "clan-pvp" };
const inHalfAnHour = () => dateToUtcInputString(new Date(Date.now() + 30 * 60000));

export default function BotTestsModule() {
  const { t } = useTranslation();
  const labels = t.admin.botTests;
  const uid = useAuthStore((state) => state.user?.discord_id);
  const [events, setEvents] = useState({ "clan-pvp": clanPvp });
  const [preview, setPreview] = useState(() => ({ minute: 30, since: Date.now() }));
  const [selected, setSelected] = useState("clan-pvp");
  const [time, setTime] = useState(inHalfAnHour);
  const [pending, setPending] = useState(null);
  const [messageUrl, setMessageUrl] = useState("");
  const location = hallLocation(events[selected]);

  useEffect(() => onValue(ref(db, "regroups/events"), (snapshot) => {
    const data = { ...snapshot.val(), "clan-pvp": clanPvp };
    setEvents(data);
    setSelected((key) => data[key] ? key : "clan-pvp");
  }, () => toast.error(t.roster.loadError)), [t.roster.loadError]);

  useEffect(() => {
    if (!pending || !uid) return;
    function finish(status, url) {
      setPending(null);
      if (status === "sent") {
        if (/^https:\/\/discord\.com\/channels\/\d+\/\d+\/\d+$/.test(url)) setMessageUrl(url);
        toast.success(labels.sent);
      } else toast.error(labels[status] || labels.failed);
    }
    const timer = setTimeout(() => finish("expired"), 35000);
    const unsubscribe = onValue(ref(db, `users/${uid}/botAlertTest`), (snapshot) => {
      const result = snapshot.val();
      if (result?.id === pending && !["pending", "sending"].includes(result.status)) {
        finish(result.status, result.messageUrl);
      }
    }, () => finish("failed"));
    return () => { clearTimeout(timer); unsubscribe(); };
  }, [pending, uid, labels]);

  async function sendTest(event) {
    event.preventDefault();
    if (pending || !uid || !events[selected]) return;
    const startMs = utcInputStringToSeconds(time) * 1000;
    const now = Date.now();
    if (!startMs || startMs <= now || startMs > now + 366 * 86400000) return toast.error(labels.invalid);
    try {
      const id = crypto.randomUUID();
      setMessageUrl("");
      setPending(id);
      const session = await getDiscordSession(getAuth().currentUser, uid);
      if (!session) throw new Error("No active Discord session");
      await set(ref(db, `users/${uid}/botAlertTest`), {
        id, eventKey: selected, startMs, status: "pending", createdAt: serverTimestamp(),
      });
    } catch {
      setPending(null);
      toast.error(labels.failed);
    }
  }

  return (
    <form onSubmit={sendTest} className="space-y-5 rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
      <div>
        <h2 className="text-xl font-bold text-white">🧪 {t.admin.tabBotTests}</h2>
        <p className="mt-2 text-sm text-slate-300">{labels.info}</p>
      </div>
      <fieldset disabled={Boolean(pending)} className="grid min-w-0 gap-4 md:grid-cols-2">
        <EventSelect events={events} selected={selected} onSelect={(key) => {
          setSelected(key);
          setPreview({ minute: 30, since: Date.now() });
        }} />
        <label className="grid min-w-0 gap-1.5 text-xs font-bold text-slate-400">
          <span className="uppercase">{labels.time}</span>
          <input type="datetime-local" required value={time} onChange={(e) => setTime(e.target.value)}
            className="h-12 w-full min-w-0 rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm
              text-white focus:outline-amber-400" />
        </label>
      </fieldset>
      {selected === "clan-pvp" && (
        <section className="rounded-xl border border-slate-800 bg-black p-4">
          <h3 className="text-sm font-semibold text-violet-300">{labels.preview}</h3>
          <ClanPvp preview={preview} />
          <label className="mx-auto mt-3 flex max-w-md flex-wrap items-center gap-3 text-sm text-slate-300">
            {labels.elapsed} · {preview.minute}
            <input type="range" min="0" max="59" value={preview.minute}
              onChange={(e) => setPreview({ minute: Number(e.target.value), since: Date.now() })}
              className="min-w-24 flex-1 cursor-pointer accent-violet-400" />
          </label>
        </section>
      )}
      {location && <p className="text-sm wrap-anywhere text-emerald-300">📍 {location}</p>}
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={!selected || !uid || Boolean(pending)}
          className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5
            font-bold text-sm text-white cursor-pointer hover:bg-indigo-500 disabled:opacity-50">
          <Send size={16} aria-hidden="true" /> {pending ? labels.sending : labels.send}
        </button>
        <button type="button" disabled={Boolean(pending)} onClick={() => setTime(inHalfAnHour())}
          className="cursor-pointer text-sm text-amber-300 hover:underline">{labels.resetTime}</button>
        {messageUrl && (
          <a href={messageUrl} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm text-indigo-300 hover:underline">
            {labels.openMessage} <ExternalLink size={15} aria-hidden="true" />
          </a>
        )}
      </div>
    </form>
  );
}
