import { getAuth } from "firebase/auth";
import { useState } from "react";

import DiscordIcon from "../../../components/SVG/DiscordIcon";
import { BASE_URL, MAKE_SCREENSHOT_STATUS } from "../../../constants/general";
import useTranslation from "../../../hooks/useTranslation";
import { getDiscordSession } from "../../../services/discordSession";
import useAuthStore from "../../../store/useAuthStore";
import {
  captureSchedule,
  takeScreenshot,
} from "../../../utils/scheduleBuilder";

const Header = ({ tableRef }) => {
  const { t } = useTranslation();

  const [screenshotStatus, setScreenshotStatus] = useState(
    MAKE_SCREENSHOT_STATUS.None,
  );

  const user = useAuthStore((state) => state.user);
  const [targets, setTargets] = useState([]);
  const [targetId, setTargetId] = useState("");
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [messageUrl, setMessageUrl] = useState("");

  const sendToDiscord = async () => {
    setSending(true);
    setFeedback("");
    setMessageUrl("");
    try {
      await getAuth().authStateReady();
      const account = getAuth().currentUser;
      const session = await getDiscordSession(account, user?.discord_id);
      if (!session) {
        setFeedback(t.sbDiscordLogin);
        return;
      }
      const headers = { Authorization: `Bearer ${session.token}` };
      const endpoint = `${BASE_URL}/api/schedule/discord/destinations`;
      if (!targetId) {
        const response = await fetch(endpoint, { headers });
        if (!response.ok) {
          setFeedback(response.status === 401 || response.status === 403
            ? t.sbDiscordLogin : `${t.sbDiscordError} (HTTP ${response.status})`);
          return;
        }
        const available = await response.json();
        if (!available.length) {
          setFeedback(t.sbDiscordNoChannels);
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
          setFeedback(t.sbDiscordNoChannels);
          return;
        }
        if (!response.ok) {
          setFeedback(response.status === 401 ? t.sbDiscordLogin : `${t.sbDiscordError} (HTTP ${response.status})`);
          return;
        }
        const { url } = await response.json();
        setMessageUrl(url);
        setFeedback(t.sbDiscordSent);
        localStorage.setItem(`schedule-discord:${account.uid}`, id);
      }
    } catch {
      setFeedback(t.sbDiscordError);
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
        md:flex-row justify-between items-start md:items-center gap-4 animate-in fade-in duration-300"
    >
      <button
        onClick={() => takeScreenshot(tableRef, setScreenshotStatus)}
        disabled={
          sending ||
          screenshotStatus === MAKE_SCREENSHOT_STATUS.Error ||
          screenshotStatus === MAKE_SCREENSHOT_STATUS.Progress
        }
        className="flex ml-auto gap-2 py-2.5 px-5 text-xs font-black uppercase tracking-wider bg-teal-600
        hover:bg-teal-500 disabled:bg-teal-800 text-white rounded-xl border border-teal-500/40
          transition-all duration-300 shadow-lg cursor-pointer"
      >
        {screenshotLabel()}
      </button>
      {targets.length > 1 && (
        <select
          aria-label={t.sbDiscordServer}
          value={targetId}
          onChange={(event) => setTargetId(event.target.value)}
          disabled={sending}
          className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
        >
          {targets.map(({ id, server, channel }) => (
            <option key={id} value={id}>
              {server} · #{channel}
            </option>
          ))}
        </select>
      )}
      <button
        type="button"
        onClick={sendToDiscord}
        disabled={
          sending || screenshotStatus === MAKE_SCREENSHOT_STATUS.Progress
        }
        className="flex gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-black uppercase text-white
        cursor-pointer hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {sending ? t.sbDiscordSending : t.sbDiscordSend}
        <DiscordIcon />
      </button>
      {feedback && (
        <p role="status" className="text-sm text-slate-300">
          {messageUrl ? (
            <a href={messageUrl} target="_blank" rel="noreferrer">
              {feedback}
            </a>
          ) : (
            feedback
          )}
        </p>
      )}
    </div>
  );
};

export default Header;
