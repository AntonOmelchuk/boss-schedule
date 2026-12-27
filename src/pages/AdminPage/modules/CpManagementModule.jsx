import { Download, ExternalLink, Minus, Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

import NativeSelect from "../../../components/UI/NativeSelect";
import { ROLES } from "../../../constants/roles";
import useAllianceParties from "../../../hooks/useAllianceParties";
import useTranslation from "../../../hooks/useTranslation";
import {
  changeCpDirectoryEntry,
  CP_NAME_LIMIT,
  googleSheetUrl,
  importMissingCpNames,
  SHEET_URL_LIMIT,
  subscribeToCpDirectory,
} from "../../../services/cpDirectory";
import useAuthStore from "../../../store/useAuthStore";
import { liveRoster, nameKey, rosterEntries } from "../../../utils/allianceDirectory";

const editorRoles = [ROLES.ADMIN, ROLES.CO_ADMIN, "CO-ADMIN"];
const inputStyle = "w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100";
const actionStyle = "rounded-lg px-2.5 py-2 text-sm font-semibold cursor-pointer disabled:opacity-50";
const primaryStyle = `${actionStyle} bg-amber-400 text-slate-950 hover:bg-amber-300`;
const secondaryStyle = `${actionStyle} text-slate-300 hover:bg-slate-800`;

export default function CpManagementModule() {
  const { t } = useTranslation();
  const labels = t.cpDirectory;
  const parties = useAllianceParties();
  const [showSaved, setShowSaved] = useState(false);
  const [missingOnly, setMissingOnly] = useState(false);
  const role = useAuthStore((state) => state.user?.role);
  const canEdit = editorRoles.includes(role);
  const [entries, setEntries] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [query, setQuery] = useState("");
  const [form, setForm] = useState(null);
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => subscribeToCpDirectory(setEntries, () => setLoadError(true)), []);

  const saved = showSaved;
  const sheet = parties?.filter((party) => !party.manual) ?? [];
  const current = rosterEntries(liveRoster(parties || [], entries || []), entries || []);
  const inSheet = (name) => sheet.some((party) => nameKey(party.name) === nameKey(name));

  function startEditing(entry = null, addToRoster = false) {
    setFeedback(null);
    const linked = Boolean(entry?.status && !entry.manual);
    const original = entry?.status ? entry.record : entry;
    const manual = addToRoster || (!saved && !linked);
    setForm({
      original, linked, name: original?.name ?? entry?.name ?? "", url: entry?.url ?? "",
      manualRoster: manual ? original?.manualRoster ?? {
        status: "active", clan: "", leader: "", party_class: "",
      } : null,
    });
  }

  async function commit(original, draft) {
    if (pending || !canEdit || loadError) return;
    if (draft?.manualRoster && !draft.removeManual && inSheet(draft.name)) {
      setFeedback({ error: "duplicate" });
      return;
    }
    setPending(true);
    setFeedback(null);
    try {
      const error = await changeCpDirectoryEntry(original, draft);
      if (error) {
        setFeedback({ error });
      } else {
        if (draft?.manualRoster) {
          setShowSaved(false);
          setQuery("");
          setMissingOnly(false);
        }
        setFeedback({ success: draft ? "saved" : "deleted" });
        setForm(null);
      }
    } catch {
      setFeedback({ error: "saveError" });
    } finally {
      setPending(false);
    }
  }

  async function importNames() {
    if (pending || !canEdit || loadError) return;
    setPending(true);
    setFeedback(null);
    try {
      const count = await importMissingCpNames(sheet.map(({ name }) => name));
      setFeedback({ success: count ? "imported" : "alreadyImported", count });
    } catch {
      setFeedback({ error: "saveError" });
    } finally {
      setPending(false);
    }
  }

  const match = form?.manualRoster && !form.original && !inSheet(form.name)
    ? entries?.find((entry) => !entry.manualRoster && nameKey(entry.name) === nameKey(form.name))
    : null;
  const list = saved ? entries : current;
  const filtered = list?.filter(({ name, clan, url }) =>
    (!missingOnly || !googleSheetUrl(url)) &&
    [name, clan].some((value) => value?.toLowerCase().includes(query.trim().toLowerCase())),
  );

  return (
    <section className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-4 text-left sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-100">{labels.title}
            <span className="ml-2 rounded-lg bg-amber-400/10 px-2 py-1 text-sm text-amber-300">
              {list?.length ?? "…"}
            </span>
          </h2>
          <p className="mt-1 text-sm text-slate-400">{t.roster.cpInfo}</p>
        </div>
        {canEdit && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={pending || !entries || loadError || !parties?.length}
              className={`${secondaryStyle} inline-flex items-center gap-2 border border-slate-700`}
              onClick={importNames}
            >
              <Download size={16} aria-hidden="true" /> {labels.importNames}
            </button>
            <button
              type="button"
              disabled={pending || !entries || loadError || !parties}
              className={`${primaryStyle} inline-flex items-center gap-2`}
              onClick={() => startEditing()}
            >
              <Plus size={16} aria-hidden="true" /> {saved ? labels.add : t.roster.addParty}
            </button>
          </div>
        )}
      </div>

      {canEdit && form && (
        <form
          key={form.original?.name || (form.linked ? form.name : "")}
          className="space-y-3 rounded-xl border border-slate-700 bg-slate-950/60 p-3"
          onSubmit={(event) => {
            event.preventDefault();
            commit(form.original, form);
          }}
        >
          <h3 className="font-semibold text-slate-100">
            {form.manualRoster && !form.original?.manualRoster ? t.roster.addParty :
              form.original ? labels.edit : form.linked ? t.roster.addLink : labels.add}
          </h3>
          <fieldset disabled={pending} className="grid min-w-0 gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
            <label className="space-y-1 text-left text-sm text-slate-300">
              <span>{labels.name}</span>
              <input
                className={inputStyle}
                value={form.name}
                readOnly={form.linked}
                maxLength={CP_NAME_LIMIT}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                autoFocus={!form.linked}
                required
              />
            </label>
            <label className="space-y-1 text-sm text-slate-300">
              <span>{labels.sheet}</span>
              <input
                className={inputStyle}
                autoFocus={form.linked}
                type="url"
                inputMode="url"
                placeholder="https://docs.google.com/spreadsheets/d/…"
                value={form.url}
                maxLength={SHEET_URL_LIMIT}
                onChange={(event) => setForm({ ...form, url: event.target.value })}
              />
            </label>
          </fieldset>
          <p className="text-xs text-slate-400">{labels.sheetHint}</p>
          {form.manualRoster && (
            <fieldset disabled={pending} className="grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {["clan", "leader", "party_class"].map((field) => (
                <label key={field} className="space-y-1 text-sm text-slate-300">
                  <span>{t.roster[field === "leader" ? "cpLeader" : field]}</span>
                  <input className={inputStyle} maxLength={128} value={form.manualRoster[field]}
                    list={field === "leader" ? undefined : `cp-${field}`}
                    onChange={(e) => setForm({ ...form, manualRoster: {
                      ...form.manualRoster, [field]: e.target.value,
                    } })} />
                  {field !== "leader" && <datalist id={`cp-${field}`}>
                    {[...new Set(current.map((row) => row[field]).filter(Boolean))].sort()
                      .map((value) => <option key={value} value={value} />)}
                  </datalist>}
                </label>
              ))}
              <label className="space-y-1 text-sm text-slate-300">
                <span>{t.roster.status}</span>
                <NativeSelect wrapperClassName="w-full" className={inputStyle} value={form.manualRoster.status}
                  onChange={(e) => setForm({ ...form, manualRoster: {
                    ...form.manualRoster, status: e.target.value,
                  } })}>
                  <option value="active">{t.roster.active}</option>
                  <option value="seasonal">{t.roster.seasonal}</option>
                </NativeSelect>
              </label>
            </fieldset>
          )}
          {match && <div className="text-sm text-amber-200">
            {t.roster.existing}
            <button type="button" className={secondaryStyle} disabled={pending}
              onClick={() => setForm({ ...form, original: match, name: match.name, url: match.url || form.url })}>
              {match.name} · {t.roster.addParty}
            </button>
          </div>}
          {form.original && form.name.trim() !== form.original.name && (
            <p className="text-sm text-amber-200">{labels.renameNotice}</p>
          )}
          <div className="flex justify-end gap-2">
            <button type="button" className={secondaryStyle} disabled={pending} onClick={() => setForm(null)}>
              {labels.cancel}
            </button>
            <button type="submit" className={primaryStyle} disabled={pending || Boolean(match)}>{labels.save}</button>
          </div>
        </form>
      )}

      {feedback?.error && <p role="alert" className="text-sm text-rose-300">{labels[feedback.error]}</p>}
      {feedback?.success && (
        <p role="status" className="text-sm text-emerald-300">
          {labels[feedback.success].replace("{count}", feedback.count)}
        </p>
      )}
      {loadError && <p role="alert" className="text-sm text-rose-300">{labels.loadError}</p>}
      {!entries && !loadError && <p role="status" className="text-sm text-slate-400">{labels.loading}</p>}

      {parties?.length === 0 && <p className="text-sm text-amber-300">{t.roster.unavailable}</p>}
      {entries && !parties && <p role="status">{labels.loading}</p>}
      {list && (entries || loadError) && parties && (
        <div className="flex flex-wrap items-center gap-3">
          {entries && [false, true].map((directory) => (
            <button type="button" key={String(directory)} aria-pressed={directory === saved}
              className={directory === saved ? primaryStyle : secondaryStyle}
              disabled={pending} onClick={() => {
                setForm(null);
                setFeedback(null);
                setShowSaved(directory);
                setQuery("");
                setMissingOnly(false);
              }}>
              {directory ? t.roster.saved : t.roster.current} · {directory ? entries.length : current.length}
            </button>
          ))}
          {!loadError && <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
            <input type="checkbox" checked={missingOnly} className="accent-amber-400"
              onChange={(e) => setMissingOnly(e.target.checked)} />
            {t.roster.missing}
          </label>}
          <input
            aria-label={labels.search}
            className={`${inputStyle} max-w-sm sm:ml-auto`}
            type="search"
            placeholder={labels.search}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {(query || missingOnly) && <span className="text-xs text-slate-400">{filtered.length} / {list.length}</span>}
        </div>
      )}
      {parties && entries && filtered?.length === 0 && (
        <p className="text-sm text-slate-400">{query.trim() || missingOnly ? labels.noResults : labels.empty}</p>
      )}
      {(entries || loadError) && filtered?.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((entry) => {
            const url = googleSheetUrl(entry.url);
            const needsLink = entry.status && !entry.manual && !url;
            return (
              <li key={entry.name} className="flex items-center gap-2 rounded-xl border border-slate-800
                bg-slate-950/60 px-3 py-2.5 hover:border-slate-600">
                <div className="flex-1 min-w-0 text-sm">
                  <strong className="block wrap-anywhere text-slate-100">{entry.name}</strong>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-slate-400">
                    {(entry.manual || entry.manualRoster) && <span className="text-amber-300">{t.roster.manual}</span>}
                    {entry.clan && <span>{entry.clan}</span>}
                    {entry.status === "seasonal" && <span>{t.roster.seasonal}</span>}
                    {url ? (
                      <a href={url} target="_blank" rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-emerald-300 hover:underline">
                        {labels.openSheet} <ExternalLink size={12} aria-hidden="true" />
                      </a>
                    ) : !loadError && <span>{entry.url ? labels.invalidUrl : t.roster.missing}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  {canEdit && !loadError && (
                    <>
                      <button
                        type="button"
                        aria-label={`${needsLink ? t.roster.addLink : labels.edit}: ${entry.name}`}
                        title={needsLink ? t.roster.addLink : labels.edit}
                        className={secondaryStyle}
                        disabled={pending}
                        onClick={() => startEditing(entry)}
                      >
                        {needsLink ? <Plus size={17} aria-hidden /> : <Pencil size={16} aria-hidden />}
                      </button>
                      {saved && !entry.manualRoster && !inSheet(entry.name) && (
                        <button type="button" disabled={pending} className={secondaryStyle}
                          title={t.roster.addParty} aria-label={`${t.roster.addParty}: ${entry.name}`}
                          onClick={() => startEditing(entry, true)}>
                          <Plus size={17} aria-hidden />
                        </button>
                      )}
                      {(entry.manual || entry.manualRoster) && (
                        <button type="button" disabled={pending} className={secondaryStyle}
                          title={t.roster.removeParty} aria-label={`${t.roster.removeParty}: ${entry.name}`}
                          onClick={() => {
                            const record = entry.record || entry;
                            if (window.confirm(t.roster.removeConfirm.replace("{name}", () => entry.name))) {
                              commit(record, { ...record, removeManual: true });
                            }
                          }}>
                          <Minus size={16} aria-hidden />
                        </button>
                      )}
                      {saved && !entry.manualRoster && <button
                        type="button"
                        aria-label={`${labels.delete}: ${entry.name}`}
                        className={`${actionStyle} text-rose-300 hover:bg-rose-950/70`}
                        disabled={pending}
                        onClick={() => {
                          if (window.confirm(labels.deleteConfirm.replace("{name}", () => entry.name))) {
                            commit(entry, null);
                          }
                        }}
                      >
                        <Trash2 size={16} aria-hidden="true" />
                      </button>}
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
