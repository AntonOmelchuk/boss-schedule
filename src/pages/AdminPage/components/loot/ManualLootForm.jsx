import { Plus, Save, Trash2 } from "lucide-react";
import { useState } from "react";

import NativeSelect from "../../../../components/UI/NativeSelect";
import { LOOT_PRESETS } from "../../../../constants/lootItems";
import useTranslation from "../../../../hooks/useTranslation";
import { saveManualLoot } from "../../../../services/lootAdmin";
import useAuthStore from "../../../../store/useAuthStore";

const field = "w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white";
const today = () => new Date().toISOString().slice(0, 10);
const emptyItem = () => ({ name: "", count: 1 });
const emptyLot = () => ({ winner: "", items: [emptyItem()] });

export default function ManualLootForm({ onSaved }) {
  const { t } = useTranslation();
  const l = t.admin.lootHistory.manual;
  const uid = useAuthStore((state) => state.user?.discord_id);
  const [date, setDate] = useState(today);
  const [mode, setMode] = useState("");
  const [names, setNames] = useState("");
  const [reason, setReason] = useState("");
  const [lots, setLots] = useState([emptyLot()]);
  const [id, setId] = useState(() => crypto.randomUUID());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const participants = names.split(/[,\n]/).map((name) => name.trim()).filter(Boolean);
  const keys = participants.map((name) => name.toLowerCase());
  const validNames = keys.length > 0 && keys.length <= 200 && new Set(keys).size === keys.length &&
    participants.every((name) => name.length <= 128);
  let pool = new Set(keys);
  const validLots = lots.every((lot) => {
    if (!pool.size) pool = new Set(keys);
    const winner = lot.winner.toLowerCase();
    if (!pool.delete(winner)) return false;
    return lot.items.length && lot.items.every(({ name, count }) => name.trim() &&
      Number.isInteger(Number(count)) && Number(count) >= 1 && Number(count) <= 10000);
  });
  const valid = validNames && validLots && mode && date && date <= today() && reason.trim();
  const changeLot = (index, update) => setLots((old) => old.map((lot, i) => i === index ? update(lot) : lot));
  const changeItem = (index, itemIndex, patch) => changeLot(index, (lot) => ({
    ...lot, items: lot.items.map((item, i) => i === itemIndex ? { ...item, ...patch } : item),
  }));

  async function submit(event) {
    event.preventDefault();
    if (!valid || saving || !uid || !window.confirm(l.confirm)) return;
    setSaving(true);
    setError("");
    try {
      await saveManualLoot(uid, {
        draw_date: date,
        reason: reason.trim(),
        draw: {
          id, mode, participants,
          lots: lots.map((lot) => ({
            winner: lot.winner,
            items: lot.items.map((item) => ({ name: item.name.trim(), count: Number(item.count) })),
          })),
        },
      });
      setId(crypto.randomUUID());
      onSaved();
    } catch (e) {
      setError(e.status === 409 ? l.duplicate : l.error);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-left">
      <h2 className="text-lg font-bold text-slate-100">{l.title}</h2>
      <p className="text-sm text-amber-300">{l.warning}</p>
      <fieldset disabled={saving} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm text-slate-300">{l.date}
            <input className={field} type="date" required max={today()} value={date}
              onChange={(e) => setDate(e.target.value)} />
          </label>
          <label className="text-sm text-slate-300">{t.admin.lootHistory.mode}
            <NativeSelect className={field} value={mode} required onChange={(e) => setMode(e.target.value)}>
              <option value="">{l.selectMode}</option>
              <option value="classic">{t.loot.classicMode}</option>
              <option value="weighted">{t.loot.weightedMode}</option>
            </NativeSelect>
          </label>
        </div>
        <label className="block text-sm text-slate-300">{l.allParticipants}
          <textarea className={field} rows={4} required value={names}
            onChange={(e) => setNames(e.target.value)} placeholder={l.participantsHint} />
        </label>
        <p className="text-xs text-slate-400">{participants.length} {t.admin.lootHistory.participants}</p>
        <label className="block text-sm text-slate-300">{t.admin.lootHistory.reason}
          <input className={field} value={reason} required maxLength={300}
            onChange={(e) => setReason(e.target.value)} />
        </label>
        <datalist id="manual-loot-items">
          {LOOT_PRESETS.map((item) => <option key={item.id} value={item.name} />)}
        </datalist>
        <div className="grid gap-3 lg:grid-cols-2">
          {lots.map((lot, index) => (
            <div key={index} className="space-y-3 rounded-xl border border-slate-700 bg-slate-950/60 p-3">
              <div className="flex items-center justify-between text-amber-300 font-bold">
                <span>{t.loot.lotHeader} #{index + 1}</span>
                <button type="button" disabled={lots.length === 1} aria-label={l.removeLot}
                  className="p-2 text-rose-300 disabled:opacity-40 cursor-pointer"
                  onClick={() => setLots((old) => old.filter((_, i) => i !== index))}><Trash2 size={16} /></button>
              </div>
              <label className="block text-sm text-slate-300">{l.winner}
                <NativeSelect className={field} required value={lot.winner}
                  onChange={(e) => changeLot(index, (v) => ({ ...v, winner: e.target.value }))}>
                  <option value="">{l.selectWinner}</option>
                  {participants.map((name, i) => <option key={i} value={name}>{name}</option>)}
                </NativeSelect>
              </label>
              {lot.items.map((item, itemIndex) => (
                <div key={itemIndex} className="grid grid-cols-[minmax(0,1fr)_4.5rem_auto] items-end gap-2">
                  <label className="text-xs text-slate-400">{l.item}
                    <input list="manual-loot-items" className={field} value={item.name} required maxLength={128}
                      onChange={(e) => changeItem(index, itemIndex, { name: e.target.value })} />
                  </label>
                  <label className="text-xs text-slate-400">{l.qty}
                    <input className={field} type="number" required min={1} max={10000} step={1} value={item.count}
                      onChange={(e) => changeItem(index, itemIndex, { count: e.target.value })} />
                  </label>
                  <button type="button" disabled={lot.items.length === 1} aria-label={l.removeItem}
                    className="p-2 text-rose-300 cursor-pointer disabled:opacity-40"
                    onClick={() => changeLot(index, (v) => ({
                      ...v, items: v.items.filter((_, i) => i !== itemIndex),
                    }))}><Trash2 size={16} /></button>
                </div>
              ))}
              <button type="button" disabled={lot.items.length >= 100} className="text-cyan-300 text-sm cursor-pointer"
                onClick={() => changeLot(index, (v) => ({ ...v, items: [...v.items, emptyItem()] }))}>
                + {l.addItem}
              </button>
            </div>
          ))}
        </div>
        <button type="button" disabled={lots.length >= 200}
          className="flex items-center gap-2 rounded-lg border border-slate-700 p-2 text-sm
            text-cyan-300 cursor-pointer"
          onClick={() => setLots((old) => [...old, emptyLot()])}><Plus size={16} /> {l.addLot}</button>
        {!validLots && <p className="text-xs text-slate-400">{l.roundHint}</p>}
        <button type="submit" disabled={!valid || saving || !uid}
          className="flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 font-bold text-slate-950
            disabled:opacity-50 cursor-pointer"><Save size={16} /> {saving ? l.saving : l.save}</button>
      </fieldset>
      {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}
    </form>
  );
}
