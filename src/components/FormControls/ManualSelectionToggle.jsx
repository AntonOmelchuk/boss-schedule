import useTranslation from "../../hooks/useTranslation";

export default function ManualSelectionToggle({ manual, onClick, disabled }) {
  const { t } = useTranslation();
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="cursor-pointer text-left py-1 text-xs font-medium leading-tight text-amber-400 hover:text-amber-300
        disabled:opacity-50"
    >
      {manual ? t.afkChecker.selectFromListBtn : t.afkChecker.typeManuallyBtn}
    </button>
  );
}
