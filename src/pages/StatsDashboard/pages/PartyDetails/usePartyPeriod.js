import { useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import useAppStore from "../../../../store/useAppStore";
import { attendancePeriod } from "../../../../utils/partyAttendance";
import { periodDays } from "../../../../utils/partyDetails";

export default function usePartyPeriod() {
  const history = useAppStore((state) => state.timelineData);
  const { pathname, search, hash } = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(search);
  const days = periodDays(params.get("days"));
  const rankings = useMemo(() => attendancePeriod(history, days), [history, days]);
  const change = (days) => {
    params.set("days", days);
    navigate({ pathname, search: params.toString(), hash }, { replace: true });
  };
  return { history, rankings, change };
}
