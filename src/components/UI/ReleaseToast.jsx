import { RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import useTranslation from "../../hooks/useTranslation";
import { activateRelease, watchReleases } from "../../services/release";

const id = "app-release";

function UpdateActions({ release }) {
  const { t: { releaseNotice: copy } } = useTranslation();
  const [pending, setPending] = useState(false);

  async function update() {
    setPending(true);
    try {
      if (!navigator.onLine) throw new Error("Offline");
      await activateRelease(navigator.serviceWorker);
      window.location.reload();
    } catch {
      setPending(false);
      toast.error(copy.failed);
    }
  }

  return (
    <div className="max-w-sm rounded-2xl border border-amber-400/40 bg-slate-950 px-4 py-3 text-slate-100 shadow-xl">
      <div className="flex items-center gap-2 text-sm font-bold" role="status">
        <RefreshCw size={16} className="text-amber-400" />
        {copy.available} · v{release.version}
      </div>
      <p className="mt-1 text-xs text-slate-300">{copy.hint}</p>
      <div className="mt-3 flex items-center justify-end gap-3 text-sm font-semibold">
        <button type="button" disabled={pending} onClick={() => toast.remove(id)}
          className="min-h-10 cursor-pointer px-2 text-slate-300 hover:text-white">
          {copy.later}
        </button>
        <button type="button" disabled={pending} onClick={update}
          className="min-h-10 cursor-pointer rounded-lg bg-amber-400 px-3 text-slate-950 disabled:opacity-60">
          {pending ? copy.updating : copy.update}
        </button>
      </div>
    </div>
  );
}

export default function ReleaseToast() {
  useEffect(() => {
    if (!import.meta.env.PROD) return;
    const stop = watchReleases(import.meta.env.VITE_BUILD_ID, (release) => {
      if (!release) return toast.remove(id);
      toast.custom(<UpdateActions key={release.build} release={release} />, {
        id, duration: Infinity, position: "top-center",
      });
    });
    return () => {
      stop();
      toast.remove(id);
    };
  }, []);
  return null;
}
