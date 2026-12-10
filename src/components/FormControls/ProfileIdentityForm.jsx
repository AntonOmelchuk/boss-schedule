import { useEffect, useState } from "react";

import useTranslation from "../../hooks/useTranslation";
import { CP_NAME_LIMIT, fetchCpRoster, fetchProfileCps, saveProfileIdentity } from "../../services/cpDirectory";
import useAuthStore from "../../store/useAuthStore";
import SelectCP from "./SelectCP";
import SelectNickname from "./SelectNickname";

const retryStyle = "ml-2 text-xs font-semibold text-amber-300 underline underline-offset-2";

export default function ProfileIdentityForm({ user, onSaved, onCancel }) {
  const { t } = useTranslation();
  const labels = t.profileIdentity;
  const updateProfile = useAuthStore((state) => state.updateProfile);
  const [selectedCp, setSelectedCp] = useState(user.cp_name || "");
  const [selectedChar, setSelectedChar] = useState(user.char_name || "");
  const [manualCp, setManualCp] = useState(false);
  const [cps, setCps] = useState(null);
  const [roster, setRoster] = useState(null);
  const [cpRequest, setCpRequest] = useState(0);
  const [rosterRequest, setRosterRequest] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const useManualCp = manualCp || Boolean(cps && !cps.names.length);
  const rosterCp = useManualCp ? "" : selectedCp;

  useEffect(() => {
    const request = new AbortController();
    fetchProfileCps(user.discord_id, request.signal)
      .then((names) => {
        if (!request.signal.aborted) setCps({ names });
      })
      .catch((error) => {
        if (!request.signal.aborted) {
          setCps({ error: error.message === "signInAgain" ? "signInAgain" : "directoryError", names: [] });
        }
      });
    return () => request.abort();
  }, [cpRequest, user.discord_id]);

  useEffect(() => {
    if (!rosterCp) return;
    const request = new AbortController();
    fetchCpRoster(rosterCp, request.signal)
      .then((names) => {
        if (!request.signal.aborted) setRoster({ names, cp: rosterCp });
      })
      .catch(() => {
        if (!request.signal.aborted) setRoster({ error: true, names: [], cp: rosterCp });
      });
    return () => request.abort();
  }, [rosterRequest, rosterCp]);

  const originalCp = user.cp_name;
  const cpList = [...new Set([...(cps?.names ?? []), ...(originalCp ? [originalCp] : [])])];
  const activeRoster = roster?.cp === rosterCp ? roster : null;
  const previousChar = selectedCp === originalCp && user.char_name;
  const playerList = [...new Set([...(activeRoster?.names ?? []), ...(previousChar ? [previousChar] : [])])];
  const cp = selectedCp.trim();
  const nickname = selectedChar.trim();
  const canSave = !saving && cp && cp.length <= CP_NAME_LIMIT && (useManualCp || cpList.includes(cp)) &&
    nickname && nickname.length <= CP_NAME_LIMIT && cps?.error !== "signInAgain";

  async function submit(event) {
    event.preventDefault();
    if (!canSave) return;
    setSaving(true);
    setSaveError("");
    try {
      const profile = await saveProfileIdentity(user.discord_id, cp, nickname);
      updateProfile(profile, user.discord_id);
      onSaved();
    } catch (error) {
      setSaveError(error.message === "signInAgain" ? "signInAgain" : "saveError");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="space-y-4 text-left" onSubmit={submit}>
      <SelectCP
        cpList={cpList}
        selectedCp={selectedCp}
        loadingCps={!cps && !cpList.length}
        disabled={saving}
        manual={useManualCp}
        maxLength={CP_NAME_LIMIT}
        onToggle={!cps || cps.names.length ? () => {
          if (useManualCp && !cpList.includes(selectedCp)) setSelectedCp("");
          setManualCp(!useManualCp);
          setRoster(null);
        } : undefined}
        handleCpChange={(event) => {
          setSelectedCp(event.target.value);
          if (useManualCp) {
            setManualCp(true);
          } else {
            setSelectedChar("");
            setRoster(null);
          }
        }}
      />
      {!cps && <p role="status" className="text-xs text-slate-400">{labels.loadingDirectory}</p>}
      {cps?.error === "signInAgain" && <p role="alert" className="text-xs text-rose-300">{labels.signInAgain}</p>}
      {cps?.error === "directoryError" && (
        <p role="status" className="text-xs text-slate-400">
          {labels.directoryError}
          <button
            type="button"
            className={retryStyle}
            onClick={() => { setCps(null); setCpRequest((value) => value + 1); }}
          >{labels.retry}</button>
        </p>
      )}
      {cps && !cps.error && !cps.names.length && (
        <p role="status" className="text-xs text-slate-400">{labels.emptyDirectory}</p>
      )}
      {(rosterCp || useManualCp) && (
        <>
          {rosterCp && !activeRoster && (
            <p role="status" className="text-xs text-slate-400">{t.onboarding.loadingPlayers}</p>
          )}
          {activeRoster?.error && (
            <p role="status" className="text-xs text-slate-400">
              {labels.rosterError}
              <button
                type="button"
                className={retryStyle}
                onClick={() => { setRoster(null); setRosterRequest((value) => value + 1); }}
              >{labels.retry}</button>
            </p>
          )}
          <SelectNickname
            key={rosterCp}
            playerList={playerList}
            selectedChar={selectedChar}
            setSelectedChar={setSelectedChar}
            isDisabled={saving}
            maxLength={CP_NAME_LIMIT}
            manualOnly={useManualCp || Boolean(activeRoster && !activeRoster.names.length)}
          />
        </>
      )}
      {saveError && <p role="alert" className="text-xs text-rose-300">{labels[saveError]}</p>}
      <div className="flex gap-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="px-3 py-2 rounded-xl bg-slate-800 text-slate-200 text-xs font-semibold disabled:opacity-50"
          >{t.cpDirectory.cancel}</button>
        )}
        <button
          type="submit"
          disabled={!canSave}
          className="flex-1 rounded-xl bg-amber-500 px-3 py-2.5 text-xs font-bold text-slate-950
            hover:bg-amber-400 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
        >
          {saving ? t.onboarding.saving : onCancel ? t.cpDirectory.save : t.onboarding.submitBtn}
        </button>
      </div>
    </form>
  );
}
