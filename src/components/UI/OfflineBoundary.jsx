import { WifiOff } from "lucide-react";
import { useState, useSyncExternalStore } from "react";

import { LANGUAGES } from "../../constants/general";
import useTranslation from "../../hooks/useTranslation";
import { getOnlineSnapshot, subscribeConnectivity } from "../../utils/connectivity";

const getServerSnapshot = () => true;
const offlineCopy = {
  [LANGUAGES.UA]: {
    title: "Немає інтернет-з’єднання",
    description: "Перевірте підключення. Застосунок продовжить роботу автоматично, коли зв’язок відновиться.",
  },
  [LANGUAGES.EN]: {
    title: "No internet connection",
    description: "Check your connection. The app will resume automatically when you’re back online.",
  },
};

export default function OfflineBoundary({ children }) {
  const online = useSyncExternalStore(subscribeConnectivity, getOnlineSnapshot, getServerSnapshot);
  const [hasBeenOnline, setHasBeenOnline] = useState(online);
  const { language } = useTranslation();
  const labels = offlineCopy[language] || offlineCopy[LANGUAGES.EN];

  // Do not initialise network-dependent screens on a cold offline launch.
  // Once mounted, keep their state intact through a temporary disconnection.
  if (online && !hasBeenOnline) setHasBeenOnline(true);

  return (
    <>
      {(online || hasBeenOnline) && (
        <div inert={!online} aria-hidden={!online || undefined}>
          {children}
        </div>
      )}

      {!online && (
        <section
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-[2147483647] flex items-center justify-center overflow-y-auto
            bg-[#07090f] px-6 text-center text-slate-100"
        >
          <div className="max-w-md flex flex-col items-center gap-4 py-8">
            <div className="grid size-20 place-items-center rounded-2xl border border-slate-700
              bg-slate-900/80 text-slate-400">
              <WifiOff size={36} aria-hidden="true" />
            </div>
            <h1 className="text-2xl font-bold">{labels.title}</h1>
            <p className="text-sm leading-relaxed text-slate-400">{labels.description}</p>
          </div>
        </section>
      )}
    </>
  );
}
