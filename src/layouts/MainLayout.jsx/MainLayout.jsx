import { useEffect, useState } from "react";
import { Toaster } from "react-hot-toast";
import { useLocation } from "react-router-dom";

import { getUnseenAnnouncement } from "../../constants/announcements";
import { BREAKPOINTS } from "../../constants/general";
import { MARKETPLACE_ROUTE } from "../../constants/routes";
import { SiegeBadgeContext } from "../../hooks/SiegeBadgeContext";
import useContentBadges from "../../hooks/useContentBadges";
import useMediaQuery from "../../hooks/useMediaQuery";
import MagicSparks from "../../pages/IronGates/components/MagicSparks";
import SkyStars from "../../pages/IronGates/components/SkyStars";
import Footer from "../Footer/Footer";
import Header from "../Header/Header";
import MobileTabs from "../MobileTabs/MobileTabs";

const MainLayout = ({ children }) => {
  const { pathname, hash, key } = useLocation();
  const { counts: badgeCounts, siegeUnread, acknowledgeSiege } = useContentBadges();
  const isDesktop = useMediaQuery(BREAKPOINTS.IS_DESKTOP);

  // List of routes where mobile tabs SHOULD be visible
  const showMobileTabsOnRoutes = [
    "/",
    "/statistics",
    "/media",
    "/alliance/proof",
    MARKETPLACE_ROUTE,
  ];
  const shouldShowTabs = showMobileTabsOnRoutes.includes(pathname);

  const [announcement, setAnnouncement] = useState(getUnseenAnnouncement);
  const [shownAt, setShownAt] = useState(null);
  const onAnnouncedPage = announcement?.updates.some(
    ({ path }) => path === pathname || path === pathname + hash,
  );
  const showAnnouncement =
    announcement &&
    !onAnnouncedPage &&
    ![
      "/iron-gates",
      "/admin",
      "/onboarding",
      "/auth/callback",
      "/404",
    ].includes(pathname) &&
    (announcement.settings ||
      isDesktop ||
      (shouldShowTabs && pathname !== "/statistics")) &&
    (shownAt === null || shownAt === key);

  useEffect(() => {
    if (!showAnnouncement) return;
    try {
      localStorage.setItem(`announcement:${announcement.id}`, "seen");
    } catch {
      // The announcement is still dismissible when storage is unavailable.
    }
  }, [announcement, key, showAnnouncement, shownAt]);

  function dismissAnnouncement() {
    setAnnouncement(undefined);
  }

  if (shownAt === null && showAnnouncement) setShownAt(key);
  if (announcement && shownAt !== null && shownAt !== key)
    dismissAnnouncement();

  if (pathname === "/iron-gates" || pathname.startsWith("/iron-gates/")) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 font-sans relative overflow-hidden flex flex-col">
        <Toaster />
        <MagicSparks />
        <SkyStars />

        {children}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black flex flex-col text-slate-200 font-sans">
      {/* 1. Header inside min-h-screen container */}
      <Header
        badgeCounts={badgeCounts}
        announcement={
          showAnnouncement && (isDesktop || announcement.settings)
            ? announcement
            : null
        }
        onDismiss={dismissAnnouncement}
      />

      {/* 2. Main content takes all available free space */}
      <Toaster />
      <SkyStars />
      <main className="flex-1 w-full mx-auto p-2.5 md:p-8">
        <SiegeBadgeContext.Provider value={{ siegeUnread, acknowledgeSiege }}>
          {children}
        </SiegeBadgeContext.Provider>
      </main>

      {/* 3. Footer automatically snaps to the bottom if space allows */}
      {isDesktop ? (
        <Footer />
      ) : (
        shouldShowTabs && (
          <MobileTabs
            badgeCounts={badgeCounts}
            announcement={
              showAnnouncement && !announcement.settings ? announcement : null
            }
            onDismiss={dismissAnnouncement}
          />
        )
      )}
    </div>
  );
};

export default MainLayout;
