import { getAuth } from "firebase/auth";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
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

const Header = ({ tableRef, scheduleKey }) => {
  const { t } = useTranslation();

  const [screenshotStatus, setScreenshotStatus] = useState(
    MAKE_SCREENSHOT_STATUS.None,
  );

  const user = useAuthStore((state) => state.user);
  const [targets, setTargets] = useState([]);
  const [targetId, setTargetId] = useState("");
  const [sending, setSending] = useState(false);
  const [sentSchedule, setSentSchedule] = useState(null);

  const sendToDiscord = async () => {
    if (sending || sentSchedule === scheduleKey) return;
    setSending(true);
    try {
      await getAuth().authStateReady();
      const account = getAuth().currentUser;
      const session = await getDiscordSession(account, user?.discord_id);
      if (!session) {
        toast.error(t.sbDiscordLogin);
        return;
      }
      const headers = { Authorization: `Bearer ${session.token}` };
      const endpoint = `${BASE_URL}/api/schedule/discord/destinations`;
      if (!targetId) {
        const response = await fetch(endpoint, { headers });
        if (!response.ok) {
          toast.error(response.status === 401 || response.status === 403
            ? t.sbDiscordLogin : `${t.sbDiscordError} (HTTP ${response.status})`);
          return;
        }
        const available = await response.json();
        if (!available.length) {
          toast.error(t.sbDiscordNoChannels);
          return;
        }
        if (available.length > 1) {
          setTargets(available);
          const saved = localStorage.getItem(`schedule-discord:${account.uid}`);
          setTargetId(
            available.find(({ id }) => id === saved)?.id ?? available[0].id,
          );
          return;
        }
        await publish(available[0].id);
      } else {
        await publish(targetId);
      }

      async function publish(id) {
        const png = await fetch(await captureSchedule(tableRef.current)).then(
          (image) => image.blob(),
        );
        const response = await fetch(`${endpoint}/${id}`, {
          method: "POST",
          headers: { ...headers, "Content-Type": "image/png" },
          body: png,
        });
        if (response.status === 403) {
          setTargets([]);
          setTargetId("");
          toast.error(t.sbDiscordNoChannels);
          return;
        }
        if (!response.ok) {
          toast.error(response.status === 401 ? t.sbDiscordLogin : `${t.sbDiscordError} (HTTP ${response.status})`);
          return;
        }
        const { url } = await response.json();
        setSentSchedule(scheduleKey);
        toast.success(<a href={url} target="_blank" rel="noreferrer">{t.sbDiscordSent}</a>);
        localStorage.setItem(`schedule-discord:${account.uid}`, id);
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
        {screenshotLabel()}
      </button>
      <button
        type="button"
        onClick={sendToDiscord}
        disabled={
          sending || sentSchedule === scheduleKey || screenshotStatus === MAKE_SCREENSHOT_STATUS.Progress
        }
        className="flex gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-black uppercase text-white
        cursor-pointer hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {sending ? t.sbDiscordSending : t.sbDiscordSend}
        <DiscordIcon />
      </button>
      {targets.length > 1 && (
        <div className="relative max-w-full">
          <select
            aria-label={t.sbDiscordServer}
            value={targetId}
            onChange={(event) => setTargetId(event.target.value)}
            disabled={sending}
            className="max-w-full truncate appearance-none cursor-pointer rounded-xl
              border border-slate-700 bg-slate-900 pl-3 pr-10 py-2 text-sm text-white"
          >
            {targets.map(({ id, server, channel }) => (
              <option key={id} value={id}>
                {server} · #{channel}
              </option>
            ))}
          </select>
          <ChevronDown aria-hidden="true" size={16}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
        </div>
      )}
    </div>
  );
};

export default Header;
