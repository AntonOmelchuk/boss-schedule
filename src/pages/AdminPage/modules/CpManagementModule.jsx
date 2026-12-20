import { Download, ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

import { ROLES } from "../../../constants/roles";
import useTranslation from "../../../hooks/useTranslation";
import { fetchAllianceParties } from "../../../services/allianceRoster";
import {
  changeCpDirectoryEntry,
  CP_NAME_LIMIT,
  googleSheetUrl,
  importMissingCpNames,
  SHEET_URL_LIMIT,
  subscribeToCpDirectory,
} from "../../../services/cpDirectory";
import useAuthStore from "../../../store/useAuthStore";

const editorRoles = [ROLES.ADMIN, ROLES.CO_ADMIN, "CO-ADMIN"];
const inputStyle = "w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100";
const actionStyle = "rounded-lg px-3 py-2 text-sm font-semibold disabled:opacity-50";
const primaryStyle = `${actionStyle} bg-amber-400 text-slate-950 hover:bg-amber-300`;
const secondaryStyle = `${actionStyle} text-slate-300 hover:bg-slate-800`;

export default function CpManagementModule() {
  const { t } = useTranslation();
  const labels = t.cpDirectory;
  const role = useAuthStore((state) => state.user?.role);
  const canEdit = editorRoles.includes(role);
  const [entries, setEntries] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [query, setQuery] = useState("");
  const [form, setForm] = useState(null);
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => subscribeToCpDirectory(setEntries, () => setLoadError(true)), []);

  function startEditing(entry = null) {
    setFeedback(null);
    setForm({ original: entry, name: entry?.name ?? "", url: entry?.url ?? "" });
  }

  async function commit(original, draft) {
    if (pending || !canEdit) return;
    setPending(true);
    setFeedback(null);
    try {
      const error = await changeCpDirectoryEntry(original, draft);
      if (error) {
        setFeedback({ error });
      } else {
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
    if (pending || !canEdit) return;
    setPending(true);
    setFeedback(null);
    try {
      const parties = await fetchAllianceParties();
      const count = await importMissingCpNames(parties.map(({ name }) => name));
      setFeedback({ success: count ? "imported" : "alreadyImported", count });
    } catch {
      setFeedback({ error: "saveError" });
    } finally {
      setPending(false);
    }
  }

  const filtered = entries?.filter(({ name }) => name.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <section className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-4 text-left sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-100">{labels.title}</h2>
          <p className="mt-1 text-sm text-slate-400">{labels.description}</p>
        </div>
        {canEdit && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={pending || !entries || loadError}
              className={`${secondaryStyle} inline-flex items-center gap-2 border border-slate-700`}
              onClick={importNames}
            >
              <Download size={16} aria-hidden="true" /> {labels.importNames}
            </button>
            <button
              type="button"
              disabled={pending || !entries || loadError}
              className={`${primaryStyle} inline-flex items-center gap-2`}
              onClick={() => startEditing()}
            >
              <Plus size={16} aria-hidden="true" /> {labels.add}
            </button>
          </div>
        )}
      </div>

      {canEdit && form && (
        <form
          key={form.original?.name || ""}
          className="space-y-3 rounded-xl border border-slate-700 bg-slate-950/60 p-3"
          onSubmit={(event) => {
            event.preventDefault();
            commit(form.original, form);
          }}
        >
          <h3 className="font-semibold text-slate-100">{form.original ? labels.edit : labels.add}</h3>
          <fieldset disabled={pending} className="grid min-w-0 gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
            <label className="space-y-1 text-left text-sm text-slate-300">
              <span>{labels.name}</span>
              <input
                className={inputStyle}
                value={form.name}
                maxLength={CP_NAME_LIMIT}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                autoFocus
                required
              />
            </label>
            <label className="space-y-1 text-sm text-slate-300">
              <span>{labels.sheet}</span>
              <input
                className={inputStyle}
                type="url"
                inputMode="url"
                placeholder="https://docs.google.com/spreadsheets/d/…"
                value={form.url}
                maxLength={SHEET_URL_LIMIT}
                onChange={(event) => setForm({ ...form, url: event.target.value })}
              />
            </label>
          </fieldset>
          {form.original && form.name.trim() !== form.original.name && (
            <p className="text-sm text-amber-200">{labels.renameNotice}</p>
          )}
          <div className="flex justify-end gap-2">
            <button type="button" className={secondaryStyle} disabled={pending} onClick={() => setForm(null)}>
              {labels.cancel}
            </button>
            <button type="submit" className={primaryStyle} disabled={pending}>{labels.save}</button>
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

      {entries?.length > 0 && (
        <input
          aria-label={labels.search}
          className={`${inputStyle} max-w-sm`}
          type="search"
          placeholder={labels.search}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      )}
      {filtered?.length === 0 && (
        <p className="text-sm text-slate-400">{query.trim() ? labels.noResults : labels.empty}</p>
      )}
      {filtered?.length > 0 && (
        <ul className="divide-y divide-slate-800 overflow-hidden rounded-xl border border-slate-800 bg-slate-950/40">
          {filtered.map((entry) => {
            const url = googleSheetUrl(entry.url);
            return (
              <li key={entry.name} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-3 py-2.5">
                <strong className="min-w-0 flex-1 wrap-anywhere text-left text-sm text-slate-100">{entry.name}</strong>
                <div className="flex items-center gap-1">
                  {url ? (
                    <a href={url} target="_blank" rel="noopener noreferrer"
                      className={`${actionStyle} flex items-center gap-1 text-amber-300 hover:bg-slate-800`}>
                      {labels.openSheet} <ExternalLink size={14} aria-hidden="true" />
                    </a>
                  ) : (
                    <span className="px-2 text-xs text-slate-400">
                      {entry.url ? labels.invalidUrl : labels.noSheet}
                    </span>
                  )}
                  {canEdit && (
                    <>
                      <button
                        type="button"
                        aria-label={`${labels.edit}: ${entry.name}`}
                        className={secondaryStyle}
                        disabled={pending}
                        onClick={() => startEditing(entry)}
                      >
                        <Pencil size={16} aria-hidden="true" />
                      </button>
                      <button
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
                      </button>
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
