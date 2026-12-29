import { useMemo, useState } from "react";

import NativeSelect from "../../components/UI/NativeSelect";
import { isSharedDev } from "../../constants/deployment";
import { ROLES } from "../../constants/roles";
import { ADMIN_TAB_KEYS } from "../../constants/routes";
import useTranslation from "../../hooks/useTranslation";
import useAuthStore from "../../store/useAuthStore";
import TabButton from "./components/TabButton";
import AppUpdatesModule from "./modules/AppUpdatesModule";
import BotTestsModule from "./modules/BotTestsModule";
import ClanRosterModule from "./modules/ClanRosterModule";
import CpManagementModule from "./modules/CpManagementModule";
import HoldingsModule from "./modules/HoldingsModule";
import LootDistributionModule from "./modules/LootDistributionModule";
import MarketplaceAdmin from "./modules/MarketplaceAdmin";
import MembersManagementModule from "./modules/MembersManagementModule";
import PrimeTimeModule from "./modules/PrimeTimeModule";
import ProofCheckerModule from "./modules/ProofCheckerModule";
import PvpBatchUpdateModule from "./modules/PvpBatchUpdateModule";
import RespawnModule from "./modules/RespawnModule";
import SystemStatusModule from "./modules/SystemStatusModule";
import UsersModule from "./modules/UsersModule";

const ADMIN_TABS = [
  {
    key: ADMIN_TAB_KEYS.TIMERS,
    labelKey: "tabTimers",
    icon: "⏳",
    component: RespawnModule,
    allowedRoles: [ROLES.ADMIN, ROLES.CO_ADMIN, ROLES.ASSISTANT],
  },
  {
    key: ADMIN_TAB_KEYS.PROOF,
    labelKey: "tabProof",
    icon: "📸",
    component: ProofCheckerModule,
    allowedRoles: [
      ROLES.ADMIN,
      ROLES.CO_ADMIN,
      ROLES.ALLY_HEAD,
      ROLES.RAID_CALLER,
      ROLES.ALLY_GENERAL,
    ],
  },
  {
    key: "CLANS",
    labelKey: "tabClans",
    icon: "🛡️",
    component: ClanRosterModule,
    allowedRoles: [ROLES.ADMIN, ROLES.CO_ADMIN],
  },
  {
    key: "HOLDINGS",
    labelKey: "tabHoldings",
    icon: "🏰",
    component: HoldingsModule,
    allowedRoles: [ROLES.ADMIN, ROLES.CO_ADMIN],
  },
  {
    key: "PRIME_TIME",
    labelKey: "tabPrimeTime",
    icon: "⏰",
    component: PrimeTimeModule,
    allowedRoles: [ROLES.ADMIN, ROLES.CO_ADMIN],
  },
  {
    key: ADMIN_TAB_KEYS.IG_MEMBERS,
    labelKey: "igMembers",
    icon: "🛡️",
    component: MembersManagementModule,
    allowedRoles: [ROLES.ADMIN, ROLES.CO_ADMIN, ROLES.ASSISTANT],
  },
  {
    key: ADMIN_TAB_KEYS.PVP,
    labelKey: "updatePvp",
    icon: "⚡",
    component: PvpBatchUpdateModule,
    allowedRoles: [ROLES.ADMIN, ROLES.CO_ADMIN, ROLES.ALLY_HEAD],
  },
  {
    key: ADMIN_TAB_KEYS.USERS,
    labelKey: "tabUsers",
    icon: "👥",
    component: UsersModule,
    allowedRoles: [
      ROLES.ADMIN,
      ROLES.CO_ADMIN,
      ROLES.ALLY_HEAD,
      ROLES.ALLY_GENERAL,
    ],
  },
  {
    key: ADMIN_TAB_KEYS.CPS,
    labelKey: "tabCps",
    icon: "🤝",
    component: CpManagementModule,
    allowedRoles: [
      ROLES.ADMIN,
      ROLES.CO_ADMIN,
      ROLES.ALLY_HEAD,
      ROLES.ALLY_GENERAL,
    ],
  },
  {
    key: "LOOT_POLICY",
    labelKey: "tabLootPolicy",
    icon: "🎲",
    component: LootDistributionModule,
    allowedRoles: [ROLES.ADMIN, ROLES.CO_ADMIN],
  },
  {
    key: "MARKETPLACE",
    component: MarketplaceAdmin,
    icon: "🛒",
    allowedRoles: [ROLES.ADMIN],
  },
  {
    key: "BOT_TESTS",
    labelKey: "tabBotTests",
    icon: "🧪",
    component: BotTestsModule,
    allowedRoles: [ROLES.ADMIN],
  },
  {
    key: "APP_UPDATES",
    labelKey: "tabAppUpdates",
    icon: "🔄",
    component: AppUpdatesModule,
    allowedRoles: [ROLES.ADMIN, ROLES.CO_ADMIN],
  },
  {
    key: ADMIN_TAB_KEYS.SYSTEM,
    labelKey: "tabSystem",
    icon: "🚨",
    component: SystemStatusModule,
    allowedRoles: [ROLES.ADMIN],
  },
];

const AdminPage = () => {
  const { t } = useTranslation();
  const { user } = useAuthStore();

  // 1. Filter only allowed tabs for role
  const availableTabs = useMemo(() => {
    if (!user?.role) return [];
    return ADMIN_TABS.filter((tab) => tab.allowedRoles.includes(user.role));
  }, [user?.role]);

  // 2. Default tab — 1st from available
  const [activeTabKey, setActiveTabKey] = useState(
    () => availableTabs[0]?.key || "",
  );

  // 3. Find current active tab
  const currentTab =
    availableTabs.find((tab) => tab.key === activeTabKey) || availableTabs[0];
  const ActiveComponent = currentTab?.component;
  const labelFor = (tab) => tab.key === "MARKETPLACE" ? t.marketplace.title : t.admin[tab.labelKey];

  if (availableTabs.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center text-slate-400">
        🔒 {t.admin.noAccess}
      </div>
    );
  }

  return (
    <div className="w-full min-w-0 py-4 space-y-5 text-left">
      {isSharedDev && (
        <p role="note" className="rounded-xl border border-amber-400/40 bg-amber-400/10 p-3 text-sm text-amber-200">
          <strong>DEV · </strong>{t.admin.sharedDataWarning}
        </p>
      )}
      {/* Header Bar */}
      <div
        className="bg-slate-900 border border-slate-800 rounded-2xl p-3 md:p-4 flex flex-col md:flex-row md:items-center
        justify-between gap-4 shadow-xl"
      >
        <div className="flex items-center gap-3">
          <div className="hidden sm:block p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl
            text-amber-400 text-2xl">
            🛡️
          </div>
          <div>
            <h1 className="text-base sm:text-xl font-bold text-white flex flex-wrap items-center gap-2">
              {t.admin.title}
              <span
                className="px-2 py-0.5 text-[10px] bg-amber-500/20 border border-amber-500/30 text-amber-400
                rounded-md font-mono uppercase"
              >
                {user?.role}
              </span>
            </h1>
            <p className="hidden sm:block text-xs text-slate-400">{t.admin.subtitle}</p>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="relative md:hidden">
        <NativeSelect wrapperClassName="w-full" iconClassName="text-amber-300"
          value={currentTab.key} onChange={(event) => setActiveTabKey(event.target.value)}
          aria-label={t.admin.title}
          className="h-12 w-full rounded-xl border border-amber-400/40 bg-slate-900 pl-4 pr-10
            font-semibold text-amber-300 focus:outline-amber-400">
          {availableTabs.map((tab) => (
            <option key={tab.key} value={tab.key}>{tab.icon} {labelFor(tab)}</option>
          ))}
        </NativeSelect>
      </div>
      <div className="hidden md:flex flex-wrap items-center gap-1.5 border-b border-slate-800 pb-3">
        {availableTabs.map((tab) => (
          <TabButton
            key={tab.key}
            active={currentTab?.key === tab.key}
            onClick={() => setActiveTabKey(tab.key)}
            icon={tab.icon}
            label={labelFor(tab)}
          />
        ))}
      </div>

      {/* Active Tab Module Content */}
      <div className="animate-fadeIn">
        {ActiveComponent && <ActiveComponent />}
      </div>
    </div>
  );
};

export default AdminPage;
