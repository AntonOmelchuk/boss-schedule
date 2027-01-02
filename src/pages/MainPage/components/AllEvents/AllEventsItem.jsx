/* eslint-disable indent */
import { MapPin } from "lucide-react";

import BadgeOwner from "../../../../components/BadgeOwner/BadgeOwner";
import OutPrime from "../../../../components/OutPrime/OutPrime";
import { BREAKPOINTS } from "../../../../constants/general";
import { useIsPWA } from "../../../../hooks/useIsPWA";
import useMediaQuery from "../../../../hooks/useMediaQuery";
import useTranslation from "../../../../hooks/useTranslation";
import useAppStore from "../../../../store/useAppStore";
import useAuthStore from "../../../../store/useAuthStore";
import { getBossColor, getDiplomacyConfig } from "../../../../utils/general";
import { shouldShowAlertBell } from "../../../../utils/pushAlertState";
import { updatePushAlert } from "../../../../utils/pushNotifications";
import EventDetailsIcon from "../EventDetailsIcon";
import AlertButton from "./AlertButton";

const AllEventsItem = ({
  id,
  ts,
  icon,
  name,
  category,
  owner,
  spawnDate,
  relation,
  isOutPrime,
  location,
  onDetails,
}) => {
  const config = getDiplomacyConfig(relation);
  const { titleClass, badgeClass, badgeIcon } = config || {};

  const isMobile = useMediaQuery(BREAKPOINTS.IS_MOBILE);

  const { t, language } = useTranslation();
  const isPWA = useIsPWA();

  const pushAlerts = useAppStore((state) => state.pushAlerts);
  const pushSyncPending = useAppStore((state) => state.pushSyncPending);
  const defaultLeadTime = useAppStore((state) => state.defaultLeadTime);

  const { user } = useAuthStore();

  const alertData = pushAlerts[id];
  const isAlertActive = !!alertData;

  const now = Date.now();
  const timeToSpawnMs = ts - now;
  const isPast = timeToSpawnMs < 0;
  const showBell = shouldShowAlertBell(alertData, timeToSpawnMs, defaultLeadTime);

  const handleBellClick = async (e) => {
    e.stopPropagation();
    const current = useAppStore.getState();
    if (current.pushSyncPending) return;
    const active = !!current.pushAlerts[id];

    try {
      await updatePushAlert({
        eventId: id,
        alert: active ? null : { leadTimeMinutes: defaultLeadTime },
        language,
        discordId: user?.discord_id || null,
      });
    } catch (err) {
      console.error("Failed to sync push subscription:", err);
      if (err.message === "Maximum limit of 5 active alerts reached.") {
        alert(t.maxAlerts);
      } else {
        alert(`${t.error} ${err.message}`);
      }
    }
  };

  const bossColor = getBossColor(name, relation);

  return (
    <div
      className={`relative rounded-xl p-3 bg-slate-900/40 transition-all duration-300
        shadow-md flex items-center justify-between gap-3.5 group min-w-65 w-full ${
          isPast
            ? "opacity-40 grayscale-[0.3] hover:opacity-80 hover:grayscale-0"
            : "hover:bg-slate-900/90"
        }`}
      style={{
        borderLeft: `4px solid ${bossColor}`,
        borderRight: `1px solid ${bossColor}40`,
        borderTop: `1px solid rgba(255, 255, 255, 0.08)`,
        borderBottom: `1px solid rgba(255, 255, 255, 0.08)`,
      }}
    >
      <EventDetailsIcon
        onClick={onDetails}
        size={isMobile ? 54 : 72}
        icon={icon}
        name={name}
        category={category}
        relation={relation}
        bossColor={bossColor}
      />

      <div className="flex-1 overflow-hidden min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <h4
            className={`font-black text-base md:text-lg tracking-wide capitalize truncate ${
              titleClass || "text-slate-100"
            }`}
          >
            {name}
          </h4>

          {owner && (
            <BadgeOwner
              badgeClass={badgeClass}
              badgeIcon={badgeIcon}
              owner={owner}
            />
          )}
          {isOutPrime && <OutPrime />}
        </div>

        <div className="text-sm md:text-base font-mono font-bold text-slate-400 mt-1 flex items-center gap-1.5">
          <span
            className="inline-block w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: bossColor }}
          />
          <span className="truncate">{spawnDate}</span>
        </div>
        {location && (
          <p className="mt-2 flex gap-1.5 text-xs text-slate-200">
            <MapPin size={14} aria-hidden="true" className="mt-0.5 shrink-0 text-emerald-400" />
            <span className="min-w-0 whitespace-pre-line wrap-anywhere">
              <span className="font-semibold text-emerald-300">
                {t.admin.holdings.location}
              </span>
              {" · "}{location}
            </span>
          </p>
        )}
      </div>

      {showBell && isPWA && (
        <div className="shrink-0">
          <AlertButton
            disabled={pushSyncPending}
            eventName={name}
            isAlertActive={isAlertActive}
            handleBellClick={handleBellClick}
            leadTimeMinutes={alertData?.leadTimeMinutes}
          />
        </div>
      )}
    </div>
  );
};

export default AllEventsItem;

