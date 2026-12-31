import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import FeatureAnnouncement from "../../components/FeatureAnnouncement/FeatureAnnouncement";
import ContentCountBadge from "../../components/UI/ContentCountBadge";
import { NAV_CONFIG, NAV_ITEMS } from "../../constants/routes";
import useTranslation from "../../hooks/useTranslation";
import { badgeForNav } from "../../utils/contentBadges";

const MobileTabs = ({ announcement, onDismiss, badgeCounts = {} }) => {
  const navigate = useNavigate();
  const { pathname, hash } = useLocation();

  const { t, language } = useTranslation();

  const isStatsRoute = pathname === "/statistics";

  const opaqueTabs = isStatsRoute;
  const currentFullLocation = `${pathname}${hash}`;

  const containerRef = useRef(null);
  const tabRefs = useRef([]);

  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });

  // Filter items based on whether user is currently viewing Statistics or Alliance pages
  const visibleNavItems = NAV_CONFIG.filter((item) => {
    if (isStatsRoute) {
      return item.showOnlyInStatsMobile;
    }

    return (
      !item.hideOnMobile &&
      !item.showOnlyInStatsMobile &&
      !item.showOnlyInAllianceMobile
    );
  }).sort((a, b) => Number(a.id === NAV_ITEMS.MARKETPLACE) - Number(b.id === NAV_ITEMS.MARKETPLACE));

  // Calculate active tab index
  const activeIndex = visibleNavItems.findIndex((item) => {
    if (isStatsRoute) {
      return (
        currentFullLocation === item.path ||
        (item.id === NAV_ITEMS.STATISTICS_POINTS && !hash)
      );
    }

    return pathname === item.path;
  });

  // Get active item config for dynamic styling
  const activeItem = visibleNavItems[activeIndex];

  // Recalculate indicator position cleanly
  useEffect(() => {
    const activeTab = tabRefs.current[activeIndex];

    if (activeTab) {
      const width = activeTab.offsetWidth * 0.9;
      const left = activeTab.offsetLeft + (activeTab.offsetWidth - width) / 2;

      setIndicatorStyle({ left, width });
    }
  }, [activeIndex, visibleNavItems.length]);

  const activeTabBorderStyles = `${
    activeItem?.indicatorGradient || "from-amber-400 via-sky-400 to-indigo-400"
  } ${
    activeItem?.indicatorShadow || "shadow-[0_-2px_8px_rgba(56,189,248,0.6)]"
  }`;

  return (
    <nav
      ref={containerRef}
      className={`sticky bottom-0 z-50 w-full border-t border-slate-800
        ${opaqueTabs ? "bg-slate-950/95" : "bg-black/40"}
        pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] flex items-center justify-around
        shadow-2xl backdrop-blur-md`}
    >
      {/* Dynamic Sliding Bottom Border Indicator */}
      {activeIndex !== -1 && activeItem && (
        <span
          className={`absolute bottom-[env(safe-area-inset-bottom)] h-0.75 bg-gradient-to-r
            rounded-t-full transition-all
            duration-300 ease-out pointer-events-none ${activeTabBorderStyles}`}
          style={{
            left: `${indicatorStyle.left}px`,
            width: `${indicatorStyle.width}px`,
          }}
        />
      )}

      {announcement && <FeatureAnnouncement announcement={announcement} mobile onDismiss={onDismiss} />}

      {visibleNavItems.map(
        (
          { id, path, mobilePath, titleKey, icon: IconComponent, title, mobileActiveClass },
          index,
        ) => {
          const isActive = index === activeIndex;
          const highlighted = announcement?.navigationItem === id;

          return (
            <button
              type="button"
              aria-current={isActive ? "page" : undefined}
              key={id}
              ref={(el) => (tabRefs.current[index] = el)}
              onClick={() => {
                if (highlighted) onDismiss();
                navigate(mobilePath || path);
              }}
              className={`flex-1 min-w-0 flex flex-col items-center justify-center min-h-11 pt-1 cursor-pointer
                transition-transform duration-200 active:scale-110
                ${highlighted ? "feature-announcement-highlight" : ""}`}
            >
              <span className="relative isolate flex h-6 w-10 items-center justify-center">
                <span
                  className={`block transition-all duration-200 ${
                    isActive
                      ? `scale-110 ${mobileActiveClass}`
                      : opaqueTabs ? "text-slate-400" : "text-slate-500 opacity-50"
                  }`}
                >
                  {IconComponent && <IconComponent size={20} />}
                </span>
                <ContentCountBadge count={badgeForNav(id, badgeCounts)} language={language}
                  className="absolute right-0 top-0 z-10 translate-x-1/4 -translate-y-1/4" />
              </span>
              <span
                className={`text-[11px] max-[375px]:text-[10px] font-bold tracking-tight whitespace-nowrap
                transition-colors duration-200
                  ${isActive ? mobileActiveClass : opaqueTabs ? "text-slate-300" : "text-slate-700"}`}
              >
                {t[titleKey] || title}
              </span>
            </button>
          );
        },
      )}
    </nav>
  );
};

export default MobileTabs;
