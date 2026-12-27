import { useId } from "react";

import useTranslation from "../../hooks/useTranslation";
import IdentityField from "./IdentityField";
import ManualSelectionToggle from "./ManualSelectionToggle";

const SelectCP = ({
  selectedCp, handleCpChange, loadingCps, cpList, disabled, manual, onToggle, maxLength, optional = false,
}) => {
  const { t } = useTranslation();
  const id = useId();
  return (
    <div className="space-y-1.5 text-left">
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
        <label htmlFor={id} className="text-xs font-bold text-slate-300">
          {optional ? t.profileIdentity.cpOptional : t.onboarding?.step1Label}
        </label>
        {onToggle && <ManualSelectionToggle manual={manual} onClick={onToggle} disabled={disabled} />}
      </div>
      {manual ? (
        <IdentityField
          id={id}
          type="text"
          value={selectedCp}
          maxLength={maxLength}
          placeholder={optional ? t.profileIdentity.noCp : t.profileIdentity.cpPlaceholder}
          onChange={handleCpChange}
          disabled={disabled}
          required={!optional}
        />
      ) : (
        <IdentityField
          id={id}
          value={selectedCp}
          onChange={handleCpChange}
          disabled={loadingCps || disabled}
          required={!optional}
        >
          <option value="">{optional ? t.profileIdentity.noCp : t.onboarding?.selectCpPlaceholder}</option>
          {cpList.map((cp) => {
            const cpName = typeof cp === "string" ? cp : cp.name || cp.id;
            return (
              <option key={cpName} value={cpName}>
                {cpName}
              </option>
            );
          })}
        </IdentityField>
      )}
    </div>
  );
};

export default SelectCP;
