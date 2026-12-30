import { Settings } from "lucide-react";
import { useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import FeatureAnnouncement from "../../components/FeatureAnnouncement/FeatureAnnouncement";
import SettingsModal from "../../components/SettingsModal/SettingsModal";
import BackButton from "../../components/UI/BackButton";
import ContentCountBadge from "../../components/UI/ContentCountBadge";
import Tab from "../../components/UI/Tab";
import {
  MARKETPLACE_ROUTE,
  NAV_CONFIG,
  NAV_ITEMS,
} from "../../constants/routes";
import useMediaQuery from "../../hooks/useMediaQuery";
import useTranslation from "../../hooks/useTranslation";
import useAuthStore from "../../store/useAuthStore";
import { badgeForNav } from "../../utils/contentBadges";
import BrandLogo from "./BrandLogo";
import DiscordAuthButton from "./DiscordAuthButton";
import UserIcon from "./UserIcon";

const desktopTabClass =
  "px-3 py-3 text-base font-bold rounded-xl min-[1620px]:px-5";

const Header = ({ announcement, onDismiss, badgeCounts = {} }) => {
  const navigate = useNavigate();
  const { pathname, hash } = useLocation();

  const { t, language } = useTranslation();
  const navBadge = (id) => {
    const count = badgeForNav(id, badgeCounts);
    return count > 0 ? <ContentCountBadge count={count} language={language} /> : null;
  };
  const showIronGates = useMediaQuery("(min-width: 1620px)");
  const { user, isAuthenticated } = useAuthStore();

  const [hoveredDropdownId, setHoveredDropdownId] = useState(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const timeoutRef = useRef(null);

  const settingsAnnouncement = announcement?.settings === true;
  const openSettings = () => {
    if (settingsAnnouncement) onDismiss();
    setIsSettingsOpen(true);
  };

  const showBackButton = pathname.startsWith("/statistics");

  const handleMouseEnter = (itemId) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setHoveredDropdownId(itemId);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setHoveredDropdownId(null);
    }, 150);
  };

  return (
    <>
      <header
        className="pt-[env(safe-area-inset-top)] w-full border-b border-slate-800/80 bg-slate-950/10
          backdrop-blur-md sticky top-0 z-40 px-4 md:px-8"
      >
        <div className="py-4 flex items-center justify-between w-full">
          {/* 1. BRAND / LOGO */}
          <div className="flex-1 flex items-center justify-start min-w-0">
            <div className="flex min-w-0 items-center gap-2 md:gap-3">
              {showBackButton && <BackButton />}
              <BrandLogo onClick={() => navigate("/")} />
            </div>
          </div>

          {/* 2. NAVIGATION LINKS */}
          <nav
            className="hidden xl:flex items-center gap-1 bg-slate-900/30 p-1 border
            border-slate-800 rounded-2xl shrink-0"
          >
            {NAV_CONFIG.filter(
              (item) =>
                !item.showOnlyInStatsMobile &&
                !item.onlyMobile &&
                (showIronGates || item.id !== NAV_ITEMS.IRON_GATES),
            ).map((item) => {
              const itemBasePath = item.path.split("#")[0]; // "/alliance/loot" -> "/alliance/loot" || "/statistics"
              const parentSegment = itemBasePath.split("/")[1]; // "alliance" || "statistics"

              const isActive = item.hasDropdown
                ? pathname.startsWith(`/${parentSegment}`) &&
                  pathname !== MARKETPLACE_ROUTE
                : pathname === item.path;

              const itemTitle = t[item.titleKey] || item.title;

              const highlighted = announcement?.navigationItem === item.id;
              const isDropdownOpen = item.hasDropdown && hoveredDropdownId === item.id;
              return (
                <div key={item.id} className={highlighted ? "relative feature-announcement-highlight" : "relative"}>
                  <div
                    onMouseEnter={item.hasDropdown ? () => handleMouseEnter(item.id) : undefined}
                    onMouseLeave={item.hasDropdown ? handleMouseLeave : undefined}
                  >
                    <Tab
                      onClickHandler={() => {
                        if (highlighted) onDismiss();
                        navigate(item.path);
                      }}
                      isActive={isActive}
                      title={itemTitle}
                      Icon={item.icon}
                      badge={navBadge(item.id)}
                      className={desktopTabClass}
                      activeClassName={item.activeClass}
                      inactiveClassName="text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
                    />

                    {/* POPUP DROPDOWN WITH SUB-TABS */}
                    {isDropdownOpen && (
                      <div className="absolute top-full left-0 pt-2 w-52 z-50">
                        <div
                          className="bg-slate-900/95 border border-slate-800 rounded-2xl p-1.5 shadow-2xl
                            backdrop-blur-xl flex flex-col gap-1"
                        >
                          {item.subTabs?.map((subTab) => {
                            const isSubActive = subTab.hash
                              ? pathname === itemBasePath &&
                                (hash === subTab.hash ||
                                  (!hash &&
                                    subTab.hash === item.subTabs[0]?.hash))
                              : pathname === subTab.path;

                            const subTabTitle =
                              t[subTab.titleKey] || subTab.title;

                            return (
                              <Tab
                                key={subTab.id}
                                onClickHandler={() => {
                                  navigate(subTab.path);
                                  setHoveredDropdownId(null);
                                }}
                                isActive={isSubActive}
                                title={subTabTitle}
                                Icon={subTab.icon}
                                badge={navBadge(subTab.id)}
                                className="px-4 py-2.5 text-sm font-bold rounded-xl cursor-pointer justify-start"
                                activeClassName={item.activeClass}
                                inactiveClassName="text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
                              />
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                  {highlighted && !hoveredDropdownId && (
                    <FeatureAnnouncement announcement={announcement} onDismiss={onDismiss} />
                  )}
                </div>
              );
            })}
          </nav>

          {/* 3. SETTINGS BUTTON */}
          <div className="ml-1 flex shrink-0 items-center justify-end md:ml-0 md:min-w-0 md:flex-1 relative">
            {isAuthenticated ? (
              <div className={settingsAnnouncement ? "feature-announcement-highlight" : ""}>
                <UserIcon user={user} setIsSettingsOpen={openSettings} />
              </div>
            ) : (
              <div className="flex items-center gap-1.5 md:flex-col md:items-stretch min-[1620px]:flex-row-reverse">
                <DiscordAuthButton
                  returnToMarketplace={pathname === MARKETPLACE_ROUTE}
                />
                <button type="button" aria-haspopup="dialog" aria-label={t.settingsTitle} title={t.settingsTitle}
                  onClick={openSettings}
                  className={`grid min-h-11 min-w-11 cursor-pointer place-items-center rounded-xl border
                    border-slate-700 bg-slate-900/70 text-slate-300 hover:text-white
                    focus-visible:outline-2 focus-visible:outline-sky-300
                    ${settingsAnnouncement ? "feature-announcement-highlight" : ""}`}>
                  <Settings size={21} aria-hidden="true" />
                </button>
              </div>
            )}
            {settingsAnnouncement && (
              <FeatureAnnouncement announcement={announcement} onDismiss={onDismiss} settings />
            )}
          </div>
        </div>
      </header>

      {/* Settings screen / drawer */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </>
  );
};

export default Header;
