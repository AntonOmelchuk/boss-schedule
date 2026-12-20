// src/components/FormControls/SelectNickname.jsx
import { useId, useState } from "react";

import useTranslation from "../../hooks/useTranslation";
import IdentityField from "./IdentityField";
import ManualSelectionToggle from "./ManualSelectionToggle";

/**
 * Reusable Nickname Selector component that allows choosing from a list
 * or manually entering a custom character name.
 */
const SelectNickname = ({
  selectedChar,
  setSelectedChar,
  playerList = [],
  isDisabled = false,
  maxLength,
  manualOnly = false,
}) => {
  const { t } = useTranslation();
  const [isCustomMode, setIsCustomMode] = useState(false);
  const id = useId();

  const handleModeToggle = () => {
    setIsCustomMode((prev) => !prev);
    setSelectedChar(""); // Clear selected value on mode switch
  };

  return (
    <div className="space-y-1.5 text-left">
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
        <label htmlFor={id} className="block text-xs font-bold text-slate-300">
          {t.afkChecker?.nicknameLabel || t.onboarding?.step2Label}
        </label>
        {!manualOnly && (
          <ManualSelectionToggle manual={isCustomMode} onClick={handleModeToggle} disabled={isDisabled} />
        )}
      </div>

      {manualOnly || isCustomMode ? (
        <IdentityField
          id={id}
          type="text"
          maxLength={maxLength}
          value={selectedChar}
          onChange={(e) => {
            setIsCustomMode(true);
            setSelectedChar(e.target.value);
          }}
          placeholder={t.afkChecker?.customNamePlaceholder}
          disabled={isDisabled}
          required
        />
      ) : (
        <IdentityField
          id={id}
          value={selectedChar}
          onChange={(e) => setSelectedChar(e.target.value)}
          disabled={isDisabled}
          required
        >
          <option value="">{t.onboarding?.selectCharPlaceholder}</option>
          {playerList.length > 0 ? (
            playerList.map((player) => (
              <option key={player} value={player}>
                {player}
              </option>
            ))
          ) : (
            <option value="" disabled>
              {t.onboarding?.noPlayersFound}
            </option>
          )}
        </IdentityField>
      )}
    </div>
  );
};

export default SelectNickname;
