import { X } from "lucide-react";
import { useEffect, useId, useRef } from "react";

const tones = {
  success: {
    icon: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    button: "bg-emerald-400 text-slate-950 hover:bg-emerald-300",
  },
  test: {
    icon: "border-violet-500/30 bg-violet-500/10 text-violet-300",
    button: "bg-violet-400 text-slate-950 hover:bg-violet-300",
  },
  danger: {
    icon: "border-rose-500/30 bg-rose-500/10 text-rose-300",
    button: "border border-rose-500/40 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25",
  },
};

const ConfirmDialog = ({
  title, description, confirmLabel, cancelLabel, icon: Icon, tone = "success", onConfirm, onCancel,
}) => {
  const dialogRef = useRef(null);
  const cancelRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();
  const style = tones[tone];

  useEffect(() => {
    const dialog = dialogRef.current;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    const trigger = document.activeElement;
    root.style.overflow = "hidden";
    dialog.showModal();
    // The safe action receives the initial focus; Enter cannot accidentally
    // confirm a destructive action immediately after opening the dialog.
    cancelRef.current.focus();
    return () => {
      dialog.close();
      root.style.overflow = overflow;
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => { event.preventDefault(); onCancel(); }}
      onClick={(event) => { if (event.target === dialogRef.current) onCancel(); }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[92vw] max-w-md overflow-y-auto overscroll-contain
        rounded-2xl border border-slate-700 bg-[#090f1d] text-slate-100 shadow-2xl backdrop:bg-black/75"
    >
      <div className="p-4 text-left sm:p-6">
        <div className="flex items-start gap-3">
          <div className={`grid size-11 shrink-0 place-items-center rounded-xl border ${style.icon}`}>
            <Icon size={22} aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="text-lg font-extrabold leading-tight text-slate-100">{title}</h2>
            <p id={descriptionId} className="mt-2 text-sm leading-relaxed text-slate-300">{description}</p>
          </div>
          <button type="button" onClick={onCancel} aria-label={cancelLabel}
            className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-xl bg-slate-800
              text-slate-400 hover:text-white">
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-2">
          <button ref={cancelRef} type="button" onClick={onCancel}
            className="min-h-11 cursor-pointer rounded-xl border border-slate-700 bg-slate-800 px-2 py-2
              text-sm font-semibold text-slate-200 hover:bg-slate-700">
            {cancelLabel}
          </button>
          <button type="button" onClick={onConfirm}
            className={`min-h-11 cursor-pointer rounded-xl px-2 py-2 text-sm font-bold transition-colors
              ${style.button}`}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
};

export default ConfirmDialog;
