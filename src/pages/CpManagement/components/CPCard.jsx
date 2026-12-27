import { Users } from "lucide-react";

import NativeSelect from "../../../components/UI/NativeSelect";
import { PARTY_TYPES, PARTY_TYPES_LIST } from "../../../constants/partyTypes";
import useTranslation from "../../../hooks/useTranslation";

const CpCard = ({
  cpName,
  cpData = {},
  onUpdateMeta,
  onDragStart,
  canEdit = false,
  canEditMembers = false,
}) => {
  const { t } = useTranslation();

  const partyTypeKey = cpData.party_type || PARTY_TYPES.MAGES.id;
  const partyTypeConfig = PARTY_TYPES[partyTypeKey];
  const membersCount = cpData.members_count ?? 9;

  const handleTypeChange = (e) => {
    if (!canEdit) return;
    onUpdateMeta(cpName, { party_type: e.target.value });
  };

  const handleCountChange = (e) => {
    if (!canEditMembers) return;
    const val = parseInt(e.target.value, 10);
    onUpdateMeta(cpData.firebaseKey || cpName, { members_count: isNaN(val) ? 0 : val });
  };

  if (cpData.firebaseKey) {
    return (
      <div className={`flex items-center gap-3 rounded-xl border px-3 py-2.5
        ${partyTypeConfig?.cardBg || "border-slate-700 bg-slate-900"}`}>
        {partyTypeConfig && <img src={partyTypeConfig.icon} alt="" className="size-6 shrink-0" />}
        <div className="flex-1 min-w-0 text-left">
          <div className="text-sm font-bold text-white break-words">{cpName}</div>
          <div className="mt-0.5 text-xs text-slate-400 wrap-anywhere">
            {t.cps.leader} · {cpData.leader
              ? <span className="font-semibold text-amber-200">{cpData.leader}</span>
              : "—"}
          </div>
        </div>
        <div className="flex flex-col items-end gap-1 text-xs">
          <span className={`rounded-md border px-1.5 py-0.5 ${partyTypeConfig?.badgeBg || "border-slate-600"}`}>
            {cpData.party_class || "—"}
          </span>
          <label className="flex items-center gap-1.5 font-mono text-slate-300" title={t.cps.members}>
            <Users size={13} aria-hidden="true" />
            {canEditMembers ? (
              <input
                type="number"
                min="1"
                max="18"
                aria-label={`${t.cps.members} · ${cpName}`}
                value={membersCount}
                onChange={handleCountChange}
                className="w-14 rounded border border-slate-700 bg-slate-950 text-center text-amber-400"
              />
            ) : membersCount}
          </label>
        </div>
      </div>
    );
  }

  return (
    <div
      draggable={canEdit}
      onDragStart={(e) => canEdit && onDragStart(e, cpName)}
      className={`p-3 rounded-xl border transition-all shadow-md space-y-2.5
        ${partyTypeConfig.cardBg}
        ${canEdit ? "cursor-grab active:cursor-grabbing" : "cursor-default"}`}
    >
      {/* Header: Name and Drag Indicator */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <img
            src={partyTypeConfig.icon}
            alt={partyTypeKey}
            className="w-5 h-5"
          />
          <span className="font-bold text-sm min-[1800px]:text-base text-white truncate">
            {cpName}
          </span>
        </div>
        {canEdit && (
          <span className="text-slate-500 hover:text-slate-300 text-xs cursor-grab">
            ⣿
          </span>
        )}
      </div>

      {/* Controls: Type and Player Count */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        {/* Party Type Select */}
        <div>
          <label className="block text-[10px] min-[1800px]:text-xs text-slate-400 uppercase font-semibold mb-0.5">
            {t.cps.partyType}
          </label>
          <NativeSelect
            wrapperClassName="w-full" aria-label={t.cps.partyType}
            value={partyTypeKey}
            onChange={handleTypeChange}
            disabled={!canEdit}
            className="w-full bg-slate-950/80 border border-slate-800 rounded-lg px-2 py-1 text-[10px]
              min-[1800px]:text-xs text-slate-200 focus:outline-none focus:border-amber-500
              disabled:opacity-50 disabled:cursor-not-allowed enabled:cursor-pointer"
          >
            {PARTY_TYPES_LIST.map((pt) => (
              <option key={pt.id} value={pt.id}>
                {pt.label}
              </option>
            ))}
          </NativeSelect>
        </div>

        {/* Members Count Input */}
        <div>
          <label className="block text-[10px] min-[1800px]:text-xs text-slate-400 uppercase font-semibold mb-0.5">
            {t.cps.members}
          </label>
          <input
            type="number"
            min="1"
            max="18"
            value={membersCount}
            onChange={handleCountChange}
            disabled={!canEdit}
            className="w-full bg-slate-950/80 border border-slate-800 rounded-lg px-2 py-1 text-[10px]
              min-[1800px]:text-xs text-amber-400 font-bold font-mono focus:outline-none focus:border-amber-500
              text-center disabled:opacity-50 disabled:cursor-not-allowed"
          />
        </div>
      </div>
    </div>
  );
};

export default CpCard;
