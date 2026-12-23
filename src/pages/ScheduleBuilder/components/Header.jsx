import { getAuth, onAuthStateChanged } from "firebase/auth";
import { Camera } from "lucide-react";
import { ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import DiscordIcon from "../../../components/SVG/DiscordIcon";
import { BASE_URL, MAKE_SCREENSHOT_STATUS } from "../../../constants/general";
import useTranslation from "../../../hooks/useTranslation";
import { getDiscordSession } from "../../../services/discordSession";
import useAuthStore from "../../../store/useAuthStore";
import {
  captureSchedule,
  takeScreenshot,
} from "../../../utils/scheduleBuilder";

const destinationsEndpoint = `${BASE_URL}/api/schedule/discord/destinations`;

function initialServerSelection(available, storageKey) {
  if (available.length <= 1) return available.map(({ id }) => id);

  try {
    const saved = localStorage.getItem(storageKey);
    if (saved !== null) {
      const previous = saved.startsWith("[") ? JSON.parse(saved) : [saved];
      if (Array.isArray(previous)) {
        const matching = available.filter(({ id }) => previous.includes(id));
        if (matching.length || !previous.length) return matching.map(({ id }) => id);
      }
    }
  } catch {
    // Keep the default selection when browser storage cannot be read.
  }

  return [available[0].id];
}

const ScheduleActions = ({ tableRef, scheduleKey, discordId }) => {
  const { t } = useTranslation();

  const [screenshotStatus, setScreenshotStatus] = useState(
    MAKE_SCREENSHOT_STATUS.None,
  );

  const [targets, setTargets] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [sending, setSending] = useState(false);
  const [delivery, setDelivery] = useState({ key: null, ids: [] });
  const delivered = delivery.key === scheduleKey ? delivery.ids : [];
  const pending = selectedIds.filter((id) => !delivered.includes(id));
  const canSend = targets.length > 0;
  const storageKey = `schedule-discord:${discordId}`;

  useEffect(() => {
    if (!discordId) return;
    let lookup;
    const unsubscribe = onAuthStateChanged(getAuth(), async (account) => {
      lookup?.abort();
      const controller = new AbortController();
      lookup = controller;
      const { signal } = controller;
      setTargets([]);
      setSelectedIds([]);

      try {
        const session = await getDiscordSession(account, discordId);
        if (!session || signal.aborted) return;

        const response = await fetch(destinationsEndpoint, {
          headers: { Authorization: `Bearer ${session.token}` },
          signal,
        });
        if (!response.ok) return;
        const available = await response.json();
        if (signal.aborted) return;

        setTargets(available);
        setSelectedIds(initialServerSelection(available, storageKey));
      } catch (error) {
        if (!signal.aborted) console.error("Could not check Discord destinations", error);
      }
    });
    return () => {
      unsubscribe();
      lookup?.abort();
    };
  }, [discordId, storageKey]);

  function selectServers(ids) {
    setSelectedIds(ids);
    try {
      localStorage.setItem(storageKey, JSON.stringify(ids));
    } catch {
      // Selection still works when browser storage is unavailable.
    }
  }

  const sendToDiscord = async () => {
    if (sending || !pending.length) return;
    setSending(true);
    try {
      await getAuth().authStateReady();
      const account = getAuth().currentUser;
      const session = await getDiscordSession(account, discordId);
      if (!session) {
        toast.error(t.sbDiscordLogin);
        return;
      }
      const headers = { Authorization: `Bearer ${session.token}` };
      const png = await fetch(await captureSchedule(tableRef.current)).then((image) => image.blob());
      for (const target of targets.filter(({ id }) => pending.includes(id))) {
        const label = `${target.server} · #${target.channel}`;
        try {
          const response = await fetch(`${destinationsEndpoint}/${target.id}`, {
            method: "POST",
            headers: { ...headers, "Content-Type": "image/png" },
            body: png,
          });
          if (!response.ok) {
            if (response.status === 403) {
              setTargets((current) => current.filter(({ id }) => id !== target.id));
              setSelectedIds((current) => current.filter((id) => id !== target.id));
            }
            const reason = response.status === 401 ? t.sbDiscordLogin
              : response.status === 403 ? t.sbDiscordNoChannels : t.sbDiscordError;
            toast.error(`${label}: ${reason} (HTTP ${response.status})`);
            continue;
          }
          setDelivery((last) => ({
            key: scheduleKey,
            ids: [...(last.key === scheduleKey ? last.ids : []), target.id],
          }));
          const { url } = await response.json();
          toast.success(<a href={url} target="_blank" rel="noreferrer">{label} · {t.sbDiscordSent}</a>);
        } catch {
          toast.error(`${label}: ${t.sbDiscordError}`);
        }
      }
    } catch {
      toast.error(t.sbDiscordError);
    } finally {
      setSending(false);
    }
  };

  const screenshotLabel = () => {
    if (screenshotStatus == MAKE_SCREENSHOT_STATUS.Progress)
      return t.sbScreenshotProgress;
    if (screenshotStatus === MAKE_SCREENSHOT_STATUS.Success)
      return t.sbScreenshotSuccess;
    if (screenshotStatus === MAKE_SCREENSHOT_STATUS.Error)
      return t.sbScreenshotError;
    return t.sbScreenshotBtn;
  };

  return (
    <div
      className="mb-8 border-b border-slate-800 pb-6 flex flex-col
        md:flex-row justify-end items-end md:items-center gap-4 animate-in fade-in duration-300"
    >
      <button
        onClick={() => takeScreenshot(tableRef, setScreenshotStatus)}
        disabled={
          sending ||
          screenshotStatus === MAKE_SCREENSHOT_STATUS.Error ||
          screenshotStatus === MAKE_SCREENSHOT_STATUS.Progress
        }
        className="flex gap-2 py-2.5 px-5 text-xs font-black uppercase tracking-wider bg-teal-600
        hover:bg-teal-500 disabled:bg-teal-800 text-white rounded-xl border border-teal-500/40
          transition-all duration-300 shadow-lg cursor-pointer"
      >
        <Camera size="1em" className="inline" /> {screenshotLabel()}
      </button>
      {canSend && (
        <div className="flex max-w-full flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={sendToDiscord}
            disabled={
              sending || !pending.length || screenshotStatus === MAKE_SCREENSHOT_STATUS.Progress
            }
            className="flex gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-black uppercase text-white
            cursor-pointer hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {sending ? t.sbDiscordSending : t.sbDiscordSend}
            <DiscordIcon />
          </button>
          <details className="relative max-w-full">
            <summary className="flex cursor-pointer list-none items-center gap-3 rounded-xl border border-slate-700
                bg-slate-900 px-3 py-2 text-sm text-white">
              {t.sbDiscordServer} ({selectedIds.length}/{targets.length})
              <ChevronDown size={16} aria-hidden="true" />
            </summary>
            <fieldset disabled={sending} aria-label={t.sbDiscordServer}
              className="absolute right-0 z-20 mt-1 max-h-64 w-max max-w-[85vw] overflow-y-auto rounded-xl border
                  border-slate-700 bg-slate-900 p-2 text-sm text-white shadow-xl">
              {targets.map(({ id, server, channel }) => (
                <label key={id} className="flex items-center gap-2 px-2 py-2 cursor-pointer">
                  <input type="checkbox" checked={selectedIds.includes(id)} onChange={(event) =>
                    selectServers(event.target.checked
                      ? [...selectedIds, id]
                      : selectedIds.filter((item) => item !== id))
                  } />
                  <span>{server} · #{channel}</span>
                </label>
              ))}
            </fieldset>
          </details>
        </div>
      )}
    </div>
  );
};

export default function Header(props) {
  const discordId = useAuthStore((state) => state.user?.discord_id);
  return <ScheduleActions key={discordId || "guest"} {...props} discordId={discordId} />;
}
