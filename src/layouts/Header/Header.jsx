import { useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import FeatureAnnouncement from "../../components/FeatureAnnouncement/FeatureAnnouncement";
import LanguageSwitcher from "../../components/SettingsModal/LanguageSwitcher";
import SettingsModal from "../../components/SettingsModal/SettingsModal";
import BackButton from "../../components/UI/BackButton";
import Tab from "../../components/UI/Tab";
import {
  MARKETPLACE_ROUTE,
  NAV_CONFIG,
  NAV_ITEMS,
} from "../../constants/routes";
import useMediaQuery from "../../hooks/useMediaQuery";
import useTranslation from "../../hooks/useTranslation";
import useAuthStore from "../../store/useAuthStore";
import BrandLogo from "./BrandLogo";
import DiscordAuthButton from "./DiscordAuthButton";
import UserIcon from "./UserIcon";

const desktopTabClass =
  "px-3 py-3 text-base font-bold rounded-xl min-[1620px]:px-5";

const Header = ({ announcement, onDismiss }) => {
  const navigate = useNavigate();
  const { pathname, hash } = useLocation();

  const { t } = useTranslation();
  const showIronGates = useMediaQuery("(min-width: 1620px)");
  const { user, isAuthenticated } = useAuthStore();

  const [hoveredDropdownId, setHoveredDropdownId] = useState(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const timeoutRef = useRef(null);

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

              if (item.hasDropdown) {
                const isDropdownOpen = hoveredDropdownId === item.id;

                return (
                  <div
                    key={item.id}
                    className="relative"
                    onMouseEnter={() => handleMouseEnter(item.id)}
                    onMouseLeave={handleMouseLeave}
                  >
                    <Tab
                      onClickHandler={() => navigate(item.path)}
                      isActive={isActive}
                      title={itemTitle}
                      Icon={item.icon}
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
                );
              }

              const highlighted = announcement?.navigationItem === item.id;
              return (
                <div key={item.id} className={highlighted ? "relative feature-announcement-highlight" : undefined}>
                  <Tab
                    onClickHandler={() => {
                      if (highlighted) onDismiss();
                      navigate(item.path);
                    }}
                    isActive={isActive}
                    title={itemTitle}
                    Icon={item.icon}
                    className={desktopTabClass}
                    activeClassName={item.activeClass}
                    inactiveClassName="text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
                  />
                  {highlighted && <FeatureAnnouncement announcement={announcement} onDismiss={onDismiss} />}
                </div>
              );
            })}
          </nav>

          {/* 3. SETTINGS BUTTON */}
          <div className="ml-1 flex shrink-0 items-center justify-end md:ml-0 md:min-w-0 md:flex-1">
            {isAuthenticated ? (
              <UserIcon user={user} setIsSettingsOpen={setIsSettingsOpen} />
            ) : (
              <div className="flex items-center gap-1.5 md:flex-col md:items-stretch min-[1620px]:flex-row-reverse">
                <DiscordAuthButton
                  returnToMarketplace={pathname === MARKETPLACE_ROUTE}
                />
                <LanguageSwitcher withoutLabel />
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Render Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </>
  );
};

export default Header;
