import { useId } from "react";

import useTranslation from "../../hooks/useTranslation";
import ManualSelectionToggle from "./ManualSelectionToggle";

const inputStyle = "w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white " +
  "focus:outline-none focus:border-amber-500 transition disabled:opacity-50";

const SelectCP = ({ selectedCp, handleCpChange, loadingCps, cpList, disabled, manual, onToggle, maxLength }) => {
  const { t } = useTranslation();
  const id = useId();
  return (
    <div className="space-y-1.5 text-left">
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
        <label htmlFor={id} className="text-xs font-bold text-slate-300">
          {t.onboarding?.step1Label}
        </label>
        {onToggle && <ManualSelectionToggle manual={manual} onClick={onToggle} disabled={disabled} />}
      </div>
      {manual ? (
        <input
          id={id}
          type="text"
          value={selectedCp}
          maxLength={maxLength}
          placeholder={t.profileIdentity.cpPlaceholder}
          onChange={handleCpChange}
          disabled={disabled}
          className={inputStyle}
          required
        />
      ) : (
        <select
          id={id}
          value={selectedCp}
          onChange={handleCpChange}
          disabled={loadingCps || disabled}
          className={`${inputStyle} cursor-pointer`}
          required
        >
          <option value="">{t.onboarding?.selectCpPlaceholder}</option>
          {cpList.map((cp) => {
            const cpName = typeof cp === "string" ? cp : cp.name || cp.id;
            return (
              <option key={cpName} value={cpName}>
                {cpName}
              </option>
            );
          })}
        </select>
      )}
    </div>
  );
};

export default SelectCP;
