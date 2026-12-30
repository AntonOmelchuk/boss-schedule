import { onValue, ref, update } from "firebase/database";
import { Pencil, Plus, Shield } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import useAllianceParties from "../../../hooks/useAllianceParties";
import useTranslation from "../../../hooks/useTranslation";
import { db } from "../../../services/firebase";
import {
  allianceProfiles, clanChanges, clanDirectory, enemyDirectory, eventGroups, nameKey, ownedKeys,
  validClanName, validCrest,
} from "../../../utils/allianceDirectory";
import { crestFileError, validCombinedCrest } from "../../../utils/clanCrests";
import ClanCrest from "../../CpManagement/components/ClanCrest";
import ClanDetails from "../../CpManagement/components/ClanDetails";

const primary = "inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm " +
  "font-bold text-slate-950 hover:bg-amber-300 cursor-pointer disabled:opacity-50";
const secondary = "inline-flex items-center gap-2 rounded-xl border border-slate-700 px-3 py-2 text-sm " +
  "text-slate-200 hover:border-amber-400 cursor-pointer disabled:opacity-50";
const fields = ["name", "displayName", "leader", "crest", "allyCrest", "crestMode", "combinedCrest"];
const profile = (clan) => ({
  ...Object.fromEntries(fields.map((key) => [key, clan?.[key] || ""])),
  crestMode: clan?.crestMode === "combined" ? "combined" : "separate",
});

function ClanEditor({ original, snapshot, clans, events, close, enemies }) {
  const { t } = useTranslation();
  const labels = t.roster;
  const [draft, setDraft] = useState(() => profile(original));
  const [selected, setSelected] = useState(() => ownedKeys(original, snapshot));
  const [pending, setPending] = useState(false);
  const [reading, setReading] = useState(false);
  const combined = draft.crestMode === "combined";
  const groups = eventGroups(snapshot);
  const names = { ...labels, name: enemies ? labels.clan : labels.sheetName, displayName: labels.display };

  async function upload(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const error = crestFileError(file);
    if (error) return toast.error(labels[error]);
    setReading(true);
    try {
      const data = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      if (!validCombinedCrest(data)) throw new Error("Invalid image");
      const image = new Image();
      image.src = data;
      await image.decode();
      if (!image.naturalWidth || !image.naturalHeight || Math.max(image.naturalWidth, image.naturalHeight) > 4096) {
        throw new Error("Invalid image dimensions");
      }
      setDraft((previous) => ({ ...previous, combinedCrest: data }));
      toast.success(labels.crestUploaded);
    } catch {
      toast.error(labels.crestFileInvalid);
    } finally {
      setReading(false);
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (pending || reading) return;
    const data = Object.fromEntries(fields.map((key) => [key, draft[key].trim()]));
    const other = clans.filter((row) => row.name !== original.name || row.id !== original.id);
    const duplicate = other.some((row) => [row.name, row.displayName].filter(Boolean).some((value) =>
      [nameKey(data.name), nameKey(data.displayName)].includes(nameKey(value))));
    const keyTaken = !original.id && other.some((row) => row.id === data.name);
    if (!validClanName(data.name) || duplicate || keyTaken || nameKey(data.displayName) === "npc") {
      return toast.error(labels.invalidClan);
    }
    if (!validCrest(data.crest) || !validCrest(data.allyCrest)) return toast.error(labels.invalidLink);
    if ((combined || data.combinedCrest) && !validCombinedCrest(data.combinedCrest)) {
      return toast.error(labels.combinedInvalid);
    }

    const current = clans.find((row) => row.id === original.id && row.name === original.name);
    if (original.name && (!current || fields.some((key) => current[key] !== original[key]))) {
      return toast.error(labels.stale);
    }
    const { updates, changes } = clanChanges(original, data, selected, snapshot, enemies);
    const changed = [...ownedKeys(original, snapshot), ...selected].some((key) =>
      events[key]?.owner !== snapshot[key]?.owner || events[key]?.category !== snapshot[key]?.category);
    if (!enemies && changed) return toast.error(labels.stale);
    if (!Object.keys(updates).length) return close();
    if (changes.length && !window.confirm([labels.confirm, ...changes].join("\n"))) return;
    setPending(true);
    try {
      await update(ref(db), updates);
      toast.success(t.admin.holdings.saveSuccess);
      close();
    } catch {
      toast.error(t.admin.holdings.saveError);
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="rounded-2xl border border-amber-400/30 bg-slate-900 p-4 sm:p-6">
      <fieldset disabled={pending || reading} className="min-w-0 space-y-5">
        <div className="flex flex-wrap items-center gap-3">
          <Shield size={22} className="text-amber-400" />
          <h3 className="text-lg font-semibold text-white">{original.name || labels.addClan}</h3>
          <ClanCrest crest={validCrest(draft.crest) ? draft.crest : ""}
            allyCrest={validCrest(draft.allyCrest) ? draft.allyCrest : ""}
            crestMode={draft.crestMode} combinedCrest={draft.combinedCrest} large />
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {fields.slice(0, 3).map((key) => {
            const url = key === "crest" || key === "allyCrest";
            return (
              <label key={key} className="flex min-w-0 flex-col gap-1.5 text-sm text-slate-300">
                {names[key]}
                <input
                  className="h-11 min-w-0 rounded-xl border border-slate-700 bg-slate-950 px-3 text-white outline-none
                    focus:border-amber-400 read-only:text-slate-400"
                  type={url ? "url" : "text"}
                  value={draft[key]}
                  placeholder={url ? "https://…" : key === "displayName" ? draft.name : ""}
                  required={key === "name"}
                  readOnly={key === "name" && Boolean(original.name)}
                  maxLength={url ? 2048 : 128}
                  onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
                />
              </label>
            );
          })}
        </div>
        <fieldset className="space-y-3 rounded-xl border border-slate-700 p-3">
          <legend className="px-2 text-sm font-bold text-slate-300">{labels.crestMode}</legend>
          <div className="flex flex-wrap gap-2">
            {["separate", "combined"].map((mode) => (
              <button key={mode} type="button" aria-pressed={draft.crestMode === mode}
                className={draft.crestMode === mode ? primary : secondary}
                onClick={() => setDraft((previous) => ({ ...previous, crestMode: mode }))}>
                {mode === "combined" ? labels.combinedCrest : labels.separateCrest}
              </button>
            ))}
          </div>
          {combined ? (
            <div className="space-y-3">
              <label className="flex flex-col gap-1.5 text-sm text-slate-300">
                {labels.combinedUrl}
                <input type="url" maxLength={2048} placeholder="https://…"
                  value={draft.combinedCrest.startsWith("data:") ? "" : draft.combinedCrest}
                  className="h-11 rounded-xl border border-slate-700 bg-slate-950 px-3 text-white"
                  onChange={(e) => setDraft((previous) => ({ ...previous, combinedCrest: e.target.value }))} />
              </label>
              <label className="flex flex-col gap-1.5 text-sm text-slate-300">
                {labels.uploadCrest}
                <input type="file" accept="image/png,image/webp,image/jpeg" onChange={upload}
                  className="max-w-full text-sm text-slate-300 file:mr-3 file:rounded file:border-0
                    file:bg-slate-700 file:px-3 file:py-2 file:text-white" />
              </label>
              <p className="text-xs text-slate-400">{labels.crestUploadHint}</p>
              {reading && <p role="status">{labels.crestReading}</p>}
              {draft.combinedCrest && (
                <button type="button" className={secondary}
                  onClick={() => setDraft((previous) => ({ ...previous, combinedCrest: "" }))}>
                  {labels.removeCombined}
                </button>
              )}
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {["crest", "allyCrest"].map((key) => (
                <label key={key} className="flex flex-col gap-1.5 text-sm text-slate-300">
                  {names[key]}
                  <input type="url" maxLength={2048} placeholder="https://…" value={draft[key]}
                    className="h-11 rounded-xl border border-slate-700 bg-slate-950 px-3 text-white"
                    onChange={(e) => setDraft((previous) => ({ ...previous, [key]: e.target.value }))} />
                </label>
              ))}
            </div>
          )}
          <p className="text-xs text-slate-400">{labels.crestPreserved}</p>
        </fieldset>
        {!enemies && <div className="grid gap-5 xl:grid-cols-2">
          {["siege", "ch"].map((category) => (
            <fieldset key={category} className="min-w-0">
              <legend className="mb-2 text-sm font-bold text-slate-300">{labels[category]}</legend>
              <div className="grid gap-2 sm:grid-cols-2 min-[1650px]:grid-cols-3">
                {groups[category].map(({ key, label, owner }) => (
                  <label key={key} className="flex cursor-pointer items-center gap-2 rounded-xl border
                    border-slate-700 bg-slate-950/70 p-2.5 has-checked:border-amber-400 has-checked:bg-amber-400/10">
                    <input type="checkbox" checked={selected.includes(key)}
                      className="size-4 shrink-0 accent-amber-400"
                      onChange={(e) => setSelected(e.target.checked
                        ? [...selected, key] : selected.filter((value) => value !== key))} />
                    <span className="min-w-0 text-sm text-white wrap-anywhere">{label}
                      <span className="block text-xs text-slate-400">{owner}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
        </div>}
        <div className="flex justify-end gap-2">
          <button className={secondary} type="button" onClick={close}>{t.cpDirectory.cancel}</button>
          <button className={primary}>{pending ? t.admin.holdings.saving : t.cpDirectory.save}</button>
        </div>
      </fieldset>
    </form>
  );
}

export default function ClanRosterModule() {
  const { t } = useTranslation();
  const parties = useAllianceParties();
  const [saved, setSaved] = useState(null);
  const [events, setEvents] = useState(null);
  const [enemies, setEnemies] = useState(false);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fail = () => setError(true);
    const stopClans = onValue(ref(db, "clans"), (s) => setSaved(s.val() || {}), fail);
    const stopEvents = onValue(ref(db, "regroups/events"), (s) => setEvents(s.val() || {}), fail);
    return () => { stopClans(); stopEvents(); };
  }, []);

  if (error) return <p role="alert" className="text-rose-300">{t.roster.loadError}</p>;
  if (!saved || !events || !parties) return <p role="status">{t.cpDirectory.loading}</p>;
  const allies = clanDirectory(parties, allianceProfiles(saved));
  const opponents = enemyDirectory(events, saved);
  const clans = enemies ? opponents : allies;
  return (
    <section className="space-y-4 text-left">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white">{t.roster.clanTitle}</h2>
          <p className="mt-1 text-sm text-slate-400">{enemies ? t.roster.enemyInfo : t.roster.clanInfo}</p>
        </div>
        {!editing && <button className={primary} onClick={() => setEditing({ original: {}, snapshot: events })}>
          <Plus size={16} /> {t.roster.addClan}
        </button>}
      </div>
      {!editing && <div className="flex flex-wrap gap-2">
        {[false, true].map((enemy) => (
          <button type="button" key={String(enemy)} aria-pressed={enemies === enemy}
            className={enemies === enemy ? primary : secondary} onClick={() => setEnemies(enemy)}>
            {enemy ? t.roster.enemies : t.roster.current} · {enemy ? opponents.length : allies.length}
          </button>
        ))}
      </div>}
      {!enemies && !parties.length && <p className="text-amber-300">{t.roster.unavailable}</p>}
      {editing ? (
        <ClanEditor {...editing} events={events} clans={[...clans, ...(enemies ? allies : opponents)]}
          enemies={enemies} close={() => setEditing(null)} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 min-[1800px]:grid-cols-4">
          {!clans.length && <p>{t.roster.noClan}</p>}
          {clans.map((clan) => (
            <article key={clan.name} className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
              <div className="flex items-center gap-3">
                <ClanCrest crest={clan.crest} allyCrest={clan.allyCrest}
                  crestMode={clan.crestMode} combinedCrest={clan.combinedCrest}
                  fallback={<Shield className="text-slate-400" />} />
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-white wrap-anywhere">{clan.displayName || clan.name}</h3>
                  {!enemies && <p className="text-xs text-slate-400">
                    {clan.displayName && `${clan.name} · `}
                    {clan.count ? `${clan.count} ${t.cps.cpsCount}` : t.roster.outside}
                  </p>}
                </div>
                <button type="button" className={secondary} aria-label={`${t.roster.editClan} ${clan.name}`}
                  onClick={() => setEditing({ original: clan, snapshot: events })}>
                  <Pencil size={16} />
                </button>
              </div>
              <ClanDetails clan={clan} events={Object.values(events)} />
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
