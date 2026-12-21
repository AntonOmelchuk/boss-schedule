import "@xyflow/react/dist/style.css";

import { Analytics } from "@vercel/analytics/react";
import { onValue, ref } from "firebase/database";
import { lazy, Suspense, useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import Loader from "./components/UI/Loader";
import { CATEGORIES, EVENT_TYPES } from "./constants/general";
import { MARKETPLACE_ROUTE } from "./constants/routes";
import AdminRouteGuard from "./guards/AdminRouteGuard";
import DesktopOnlyGuard from "./guards/DesktopOnlyGuard";
import MaintenanceGuard from "./guards/MaintenanceGuard";
import { useAuthSync } from "./hooks/useAuthSync";
import MainLayout from "./layouts/MainLayout.jsx/MainLayout";
import AdminPage from "./pages/AdminPage/AdminPage";
import AfkProofPage from "./pages/AfkProofPage/AfkProofPage";
import AuthCallbackPage from "./pages/AuthCallbackPage";
import CpManagementPage from "./pages/CpManagement/CpManagementPage";
import IronGatesPage from "./pages/IronGates/IronGatesPage";
import LootRandomizerPage from "./pages/LootRandomizer/LootRandomizerPage";
import MainPage from "./pages/MainPage/MainPage";
import MediaPage from "./pages/Media/MediaPage";
import NotFound from "./pages/NotFound/NotFound";
import OnboardingPage from "./pages/OnboardingPage/OnboardingPage";
import ScheduleBuilder from "./pages/ScheduleBuilder/ScheduleBuilder";
import StatsDashboard from "./pages/StatsDashboard/StatsDashboard";
import TournamentPage from "./pages/TournamentPage/TournamentPage";
import { db } from "./services/firebase";
import useAppStore from "./store/useAppStore";
import { hallLocation, isClanHall } from "./utils/clanHall";
import {
  checkIsOutPrime,
  getEmojiIcon,
  getNextWeeklyEvent,
} from "./utils/general";

const MarketplacePage = lazy(() => import("./pages/Marketplace/MarketplacePage"));

function App() {
  useAuthSync();

  const setEvents = useAppStore((state) => state.setEvents);
  const setPrimeTime = useAppStore((state) => state.setPrimeTime);
  const setIsRespawnLoading = useAppStore((state) => state.setIsRespawnLoading);

  // State for handling system maintenance mode
  const [maintenanceStatus, setMaintenanceStatus] = useState(false);

  // 1. Listen for maintenance status from Firebase Realtime DB
  useEffect(() => {
    const statusRef = ref(db, "system_status");

    const unsubscribe = onValue(
      statusRef,
      (snapshot) => {
        try {
          const data = snapshot.val();
          if (data && data.is_maintenance) {
            setMaintenanceStatus(true);
          } else {
            setMaintenanceStatus(false);
          }
        } catch (err) {
          console.error("Failed to parse maintenance status:", err);
        }
      },
      (error) => {
        console.error("Firebase maintenance listener error:", error);
      },
    );

    return () => unsubscribe();
  }, []);

  // 2. Listen for regroups / event timers
  useEffect(() => {
    setIsRespawnLoading(true);

    const regroupsRef = ref(db, "regroups");

    const unsubscribe = onValue(regroupsRef, (snapshot) => {
      const data = snapshot.val() || {};
      const eventsData = data.events || {};

      const dbPrimeTime = data.prime_time || { from: "07:00", to: "23:00" };
      if (setPrimeTime) {
        setPrimeTime(dbPrimeTime);
      }

      const parsedEvents = Object.values(eventsData)
        .filter(
          (e) =>
            e &&
            (e.respawnTimestamp ||
              (isClanHall(e) && e.day !== undefined && e.time)),
        )
        .map(
          ({
            event,
            respawnTimestamp,
            type,
            owner,
            relation,
            day,
            time,
            category,
            location,
          }) => {
            const hall = isClanHall({ type, category });
            const ts =
              hall && day !== undefined && time
                ? getNextWeeklyEvent(day, time)
                : respawnTimestamp * 1000;

            return {
              id: event,
              name: event,
              relation: relation,
              ts,
              type: hall ? EVENT_TYPES.CH : type,
              category: hall ? CATEGORIES.CH : category,
              location: hallLocation({ type, category, location }),
              owner: owner || null,
              icon: getEmojiIcon(hall ? EVENT_TYPES.CH : type),
              isOutPrime:
                category && checkIsOutPrime(category, ts, dbPrimeTime),
            };
          },
        )
        .sort((a, b) => a.ts - b.ts);

      setEvents(parsedEvents);
    });

    return () => unsubscribe();
  }, [setEvents, setPrimeTime]);

  return (
    <BrowserRouter>
      {/* Global Maintenance Guard Overlay (handles full or route-specific locking) */}
      <MaintenanceGuard maintenanceStatus={maintenanceStatus}>
        <MainLayout>
          <>
            <Routes>
              <Route path="/" element={<MainPage />} />
              {/* 🔒 Protected route: redirected to "/" if opened on mobile */}
              <Route
                path="/schedule"
                element={
                  <DesktopOnlyGuard redirectTo="/">
                    <ScheduleBuilder />
                  </DesktopOnlyGuard>
                }
              />
              <Route
                path="/admin"
                element={
                  <AdminRouteGuard redirectTo="/">
                    <AdminPage />
                  </AdminRouteGuard>
                }
              />
              <Route path="/statistics" element={<StatsDashboard />} />
              <Route
                path="/iron-gates"
                element={
                  <DesktopOnlyGuard redirectTo="/">
                    <IronGatesPage />
                  </DesktopOnlyGuard>
                }
              />
              <Route path="/media" element={<MediaPage />} />
              <Route
                path={MARKETPLACE_ROUTE}
                element={
                  <Suspense fallback={<Loader />}>
                    <MarketplacePage />
                  </Suspense>
                }
              />
              <Route path="/alliance/proof" element={<AfkProofPage />} />
              <Route path="/alliance/loot" element={<LootRandomizerPage />} />
              <Route
                path="alliance/clans"
                element={
                  <DesktopOnlyGuard redirectTo="/">
                    <CpManagementPage />
                  </DesktopOnlyGuard>
                }
              />
              <Route
                path="alliance/tournament"
                element={
                  <DesktopOnlyGuard redirectTo="/">
                    <TournamentPage />
                  </DesktopOnlyGuard>
                }
              />
              <Route path="/auth/callback" element={<AuthCallbackPage />} />
              <Route path="/onboarding" element={<OnboardingPage />} />
              <Route path="/404" element={<NotFound />} />
              <Route path="*" element={<Navigate to="/404" replace />} />
            </Routes>
            <Analytics />
          </>
        </MainLayout>
      </MaintenanceGuard>
    </BrowserRouter>
  );
}

export default App;
