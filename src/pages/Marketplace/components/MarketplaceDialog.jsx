import { X } from "lucide-react";
import { useEffect, useId, useRef } from "react";

export default function MarketplaceDialog({ title, onClose, closeLabel, busy, form, children }) {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className={form ? "market-dialog market-dialog--form" : "market-dialog"}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
    >
      <div className="market-dialog-heading">
        <h2 id={titleId} className="text-lg font-bold text-slate-100">{title}</h2>
        <button
          type="button"
          onClick={onClose}
          disabled={busy}
          aria-label={closeLabel}
          className="market-icon-button"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      {children}
    </dialog>
  );
}
