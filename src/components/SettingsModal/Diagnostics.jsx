import { useEffect } from "react";

import { watchLaunch } from "../../services/activity";
import { canReport, reportLaunch, reportMemberVersion } from "../../services/systemStatus";
import useAuthStore from "../../store/useAuthStore";

let started = false;
let lastMember = null;

// A page reload is a new launch. Login, route changes and React remounts are not.
export function ActivityReporter() {
  const uid = useAuthStore((s) => s.isAuthenticated ? s.user?.discord_id : null);
  useEffect(() => {
    if (!uid) lastMember = null;
    if (!canReport || !uid || uid === lastMember) return;
    return watchLaunch(() => {
      lastMember = uid;
      return reportMemberVersion(uid);
    });
  }, [uid]);

  useEffect(() => {
    if (!canReport || started) return;
    return watchLaunch(() => {
      started = true;
      return reportLaunch();
    });
  }, []);
  return null;
}
