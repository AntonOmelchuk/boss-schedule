import { createContext, useContext, useEffect, useLayoutEffect, useState } from "react";
import { useLocation } from "react-router-dom";

import useTranslation from "../../hooks/useTranslation";
import LoaderWithLogo from "./LoaderWithLogo";

const Pending = createContext(null);

// Route imports, dashboard data and the active tab can become ready in separate commits.
// Keep the same overlay mounted when one source hands off to the next.
export function PageLoading({ children }) {
  const [count, setCount] = useState(0);
  const [visible, setVisible] = useState(false);
  const { pathname, hash } = useLocation();
  const { t } = useTranslation();
  const busy = count > 0;

  useEffect(() => {
    if (busy === visible) return;
    const timer = setTimeout(() => setVisible(busy), busy ? 150 : 80);
    return () => clearTimeout(timer);
  }, [busy, visible]);

  let label = t.loading;
  if (pathname === "/statistics" || pathname.startsWith("/statistics/cp/")) {
    if (hash === "#epic") label = t.statsRefresh.loadingEpics;
    if (!hash || hash === "#points") label = t.loadingAllianceAnalytics;
  }

  return (
    <Pending.Provider value={setCount}>
      {children}
      {visible && <LoaderWithLogo label={label} />}
    </Pending.Provider>
  );
}

export function usePagePending(busy) {
  const setCount = useContext(Pending);
  useLayoutEffect(() => {
    if (!busy || !setCount) return;
    setCount((count) => count + 1);
    return () => setCount((count) => count - 1);
  }, [busy, setCount]);
}

export function PagePending() {
  usePagePending(true);
  return <div className="min-h-[60vh]" aria-busy="true" />;
}
