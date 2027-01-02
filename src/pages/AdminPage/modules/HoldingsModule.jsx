import { onValue, ref, serverTimestamp, update } from "firebase/database";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import Button from "../../../components/UI/Button";
import NativeSelect from "../../../components/UI/NativeSelect";
import { holdingLabels } from "../../../constants/holdingStats";
import useCurrentTime from "../../../hooks/useCurrentTime";
import useTranslation from "../../../hooks/useTranslation";
import { db } from "../../../services/firebase";
import { eventGroups } from "../../../utils/allianceDirectory";
import { hallLocation, holdingChanges, isClanHall, MAX_LOCATION_LENGTH } from "../../../utils/clanHall";
import { nextHoldingSiege } from "../../../utils/holdingStats";
import {
  participantEdit, participantLists, participantRefreshPatch, participantSides,
} from "../../../utils/siegeParticipants";
import EventSelect from "../components/EventSelect";

const RELATIONS = {
  ALLIANCE: "alliance",
  ENEMY: "enemy",
  NEUTRAL: "neutral",
};

const HoldingsModule = () => {
  const { t, language } = useTranslation();
  const now = useCurrentTime(30_000);
  const labels = holdingLabels[language] || holdingLabels.en;
  const { holdings: tHoldings = {} } = t.admin || {};

  const [eventsDb, setEventsDb] = useState({});
  const [selectedKey, setSelectedKey] = useState("");
  const [ownerInput, setOwnerInput] = useState("");
  const [relationInput, setRelationInput] = useState(RELATIONS.NEUTRAL);
  const [locationInput, setLocationInput] = useState("");
  const [skipInput, setSkipInput] = useState(false);
  const [draft, setDraft] = useState({});
  const [savingAction, setSavingAction] = useState("");
  const isSaving = Boolean(savingAction);

  useEffect(() => {
    const eventsRef = ref(db, "regroups/events");

    const unsubscribe = onValue(eventsRef, (snapshot) => {
      const data = snapshot.val() || {};
      setEventsDb(data);

      const groups = eventGroups(data);
      const keys = [...groups.siege, ...groups.ch].map((row) => row.key);
      setSelectedKey((previous) => keys.includes(previous) ? previous : keys[0] || "");
    }, () => toast.error(t.roster.loadError));

    return () => unsubscribe();
  }, [t.roster.loadError]);

  const owner = eventsDb[selectedKey]?.owner;
  const relation = eventsDb[selectedKey]?.relation;
  useEffect(() => {
    setOwnerInput(owner || "NPC");
    setRelationInput(relation || RELATIONS.NEUTRAL);
  }, [selectedKey, owner, relation]);

  const currentObj = eventsDb[selectedKey] || {};
  const location = hallLocation(currentObj);
  useEffect(() => setLocationInput(location), [selectedKey, location]);

  const skip = currentObj.skip === true;
  useEffect(() => setSkipInput(skip), [selectedKey, skip]);

  const siegeTime = nextHoldingSiege(currentObj, now);
  const saved = participantLists(currentObj.siegeParticipants);
  const edit = participantEdit(currentObj.siegeParticipants, { ...saved, ...draft }, siegeTime);
  const changes = holdingChanges(currentObj, ownerInput, relationInput, locationInput);
  if (isClanHall(currentObj) && skipInput !== skip) changes.skip = skipInput;

  if (Object.keys(edit.changes).length) {
    Object.assign(changes, edit.changes);
    changes["siegeParticipants/updatedAt"] = serverTimestamp();
  }

  const refreshPatch = participantRefreshPatch(edit, serverTimestamp());
  const updatedAt = currentObj.siegeParticipants?.updatedAt;
  const updated = Number.isFinite(updatedAt) && updatedAt > 0 ? new Date(updatedAt) : null;

  const handleRefresh = async () => {
    if (!selectedKey || !refreshPatch || isSaving) return;

    setSavingAction("refresh");
    try {
      await update(ref(db, `regroups/events/${selectedKey}`), refreshPatch);
      toast.success(labels.refreshSuccess);
    } catch (err) {
      console.error("Error updating siege participants timestamp:", err);
      toast.error(labels.refreshError);
    } finally {
      setSavingAction("");
    }
  };

  const handleSave = async () => {
    if (!selectedKey || edit.conflict || isSaving || !Object.keys(changes).length) return;
    // Do not close a different siege if the scheduled occurrence rolled over before the click.
    if ("siegeParticipants/registrationClosedFor" in changes &&
      nextHoldingSiege(currentObj, Date.now()) !== siegeTime) {
      toast.error(labels.registrationDateChanged);
      return;
    }

    setSavingAction("save");
    try {
      await update(ref(db, `regroups/events/${selectedKey}`), changes);

      setDraft({});
      toast.success(tHoldings.saveSuccess);
    } catch (err) {
      console.error("Error updating holding owner:", err);
      toast.error(tHoldings.saveError);
    } finally {
      setSavingAction("");
    }
  };

  return (
    <div className="w-full min-w-0 flex flex-col gap-6">
      <div className="border-b border-slate-800 pb-4">
        <h1 className="text-2xl font-black text-white flex items-center gap-2">
          <span>🏰</span> {tHoldings.title}
        </h1>
        <p className="text-xs text-slate-400 mt-0.5">{tHoldings.description}</p>
      </div>

      <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 flex flex-col gap-5">
        <fieldset disabled={isSaving}>
          <EventSelect events={eventsDb} selected={selectedKey} holdings onSelect={(key) => {
            setDraft({});
            setSelectedKey(key);
          }} />
        </fieldset>

        {/* Поточний стан у базі */}
        <div
          className="bg-slate-950 p-3 rounded-xl border border-slate-800/80 flex justify-between
          items-center text-xs"
        >
          <span className="text-slate-500 font-semibold">
            {tHoldings.ownerLabel}
          </span>
          <span className="text-amber-400 font-mono font-bold">
            {currentObj.owner || "NPC"} ({currentObj.relation || "neutral"})
          </span>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-slate-400 uppercase">
            {tHoldings.ownerLabel}
          </label>
          <input
            type="text"
            value={ownerInput}
            onChange={(e) => setOwnerInput(e.target.value)}
            placeholder={tHoldings.ownerPlaceholder}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm font-semibold
              text-white focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-slate-400 uppercase">
            {tHoldings.relationLabel}
          </label>
          <NativeSelect
            wrapperClassName="w-full" aria-label={tHoldings.relationLabel}
            value={relationInput}
            onChange={(e) => setRelationInput(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm font-semibold
              text-white focus:outline-none focus:border-amber-500 cursor-pointer"
          >
            <option value={RELATIONS.ALLIANCE}>
              🛡️ {tHoldings.relationAlliance}
            </option>
            <option value={RELATIONS.ENEMY}>
              💀 {tHoldings.relationEnemy}
            </option>
            <option value={RELATIONS.NEUTRAL}>
              👑 {tHoldings.relationNeutral}
            </option>
          </NativeSelect>
        </div>

        {isClanHall(currentObj) && (
          <label className="grid gap-1.5 text-left">
            <span className="flex justify-between text-xs font-bold text-slate-400">
              <span className="uppercase">{tHoldings.location}</span>
              <span className="tabular-nums">{locationInput.length}/{MAX_LOCATION_LENGTH}</span>
            </span>
            <textarea
              rows={2}
              maxLength={MAX_LOCATION_LENGTH}
              value={locationInput}
              onChange={(e) => setLocationInput(e.target.value)}
              placeholder={tHoldings.locationHint}
              className="w-full resize-y rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-base
                text-white outline-none focus:border-amber-500 md:text-sm"
            />
            <span className="text-xs text-slate-400">{tHoldings.locationHelp}</span>
          </label>
        )}

        {isClanHall(currentObj) && (
          <label className="flex items-center gap-3 text-sm font-semibold text-slate-200">
            <input
              type="checkbox"
              checked={skipInput}
              onChange={(e) => setSkipInput(e.target.checked)}
              className="h-5 w-5 accent-amber-500"
            />
            Skip (Discord alerts)
          </label>
        )}

        <fieldset disabled={isSaving || !selectedKey} className="min-w-0 border-t border-slate-800 pt-3">
          <legend className="pr-3 font-bold text-white">{labels.participants}</legend>
          <p className="mb-3 text-sm text-slate-400">{labels.instructions}</p>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-slate-400">
              {updated && Number.isFinite(updated.getTime()) ? (
                <>
                  {labels.updated} · <time dateTime={updated.toISOString()}>
                    {updated.toLocaleString(language === "ua" ? "uk-UA" : "en-GB", {
                      day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
                    })}
                  </time>
                </>
              ) : labels.noUpdate}
            </p>
            <Button onClick={handleRefresh} disabled={isSaving || !selectedKey || !refreshPatch}>
              {savingAction === "refresh" ? labels.refreshing : labels.refresh}
            </Button>
          </div>
          <p className="mb-3 text-xs text-slate-400">{labels.refreshHint}</p>
          <label className="mb-4 flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3">
            <input type="checkbox" checked={edit.registrationClosed} disabled={!siegeTime}
              onChange={(event) => setDraft({
                ...draft, registration: { occurrence: siegeTime, closed: event.target.checked },
              })}
              className="mt-0.5 h-5 w-5 shrink-0 accent-amber-500" />
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-amber-200">{labels.registrationClosed}</span>
              <span className="mt-1 block text-xs text-slate-400">
                {siegeTime ? labels.registrationHint : labels.registrationDateRequired}
              </span>
            </span>
          </label>
          <div className="grid gap-4 md:grid-cols-2">
            {participantSides.map((side) => (
              <div className="min-w-0" key={side}>
                <div className="mb-2 flex items-center justify-between gap-2 text-sm">
                  <label htmlFor={side} className={side === "alliance" ? "text-emerald-300" : "text-rose-300"}>
                    {labels[side]} · {edit.lists[side].length}
                  </label>
                  <button type="button" disabled={!edit.lists[side].length}
                    className="cursor-pointer text-xs text-slate-400 hover:text-white disabled:invisible"
                    onClick={() => setDraft({ ...draft, [side]: "" })}>{labels.clear}</button>
                </div>
                <textarea id={side} rows={5} maxLength={8000} value={draft[side] ?? saved[side].join("\n")}
                  onChange={(event) => setDraft({ ...draft, [side]: event.target.value })}
                  className="w-full resize-y rounded-xl border border-slate-700 bg-slate-950 p-3 text-base
                    text-white outline-none focus:border-sky-400 md:text-sm" />
              </div>
            ))}
          </div>
          {edit.conflict && (
            <p role="alert" className="text-rose-300 wrap-anywhere">{labels.conflict} · {edit.conflict}</p>
          )}
        </fieldset>

        <Button
          onClick={handleSave}
          disabled={isSaving || !selectedKey || Boolean(edit.conflict) || !Object.keys(changes).length}
          className="mt-2 bg-amber-500/10 text-amber-400 border-amber-500/30 hover:bg-amber-500/20
            hover:text-amber-300 hover:border-amber-500/50 justify-center py-3"
        >
          {savingAction === "save" ? tHoldings.saving : tHoldings.saveButton}
        </Button>
      </div>
    </div>
  );
};

export default HoldingsModule;
