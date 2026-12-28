import { Crown, Handshake, Megaphone, Shield, ShieldCheck, Star, Swords } from "lucide-react";

export const ROLES = {
  ADMIN: "ADMIN",
  CO_ADMIN: "CO_ADMIN",
  ASSISTANT: "ASSISTANT",
  ALLY_HEAD: "ALLY_HEAD",
  ALLY_GENERAL: "ALLY_GENERAL",
  RAID_CALLER: "RAID_CALLER",
  CP_LEADER: "CP_LEADER",
  MEMBER: "MEMBER",
};

export const ROLES_LIST = Object.values(ROLES);

const ADMIN_ROLES = [
  ROLES.ADMIN,
  ROLES.CO_ADMIN,
  ROLES.ASSISTANT,
  ROLES.ALLY_HEAD,
  ROLES.ALLY_GENERAL,
  ROLES.RAID_CALLER,
];

export const canAccessAdmin = ({ isAuthenticated, user }) =>
  Boolean(isAuthenticated && ADMIN_ROLES.includes(user?.role));

export const canSaveLoot = ({ isAuthenticated, user }) =>
  Boolean(isAuthenticated && [...ADMIN_ROLES, ROLES.CP_LEADER].includes(user?.role));

export const canManageLoot = ({ isAuthenticated, user }) =>
  Boolean(isAuthenticated && [ROLES.ADMIN, ROLES.CO_ADMIN].includes(user?.role));

export const ROLE_BADGE_CONFIG = {
  [ROLES.ADMIN]: {
    label: "ADMIN",
    Icon: Crown,
    className:
      "bg-amber-500/20 text-amber-400 border-amber-500/40 shadow-amber-500/10",
  },
  [ROLES.CO_ADMIN]: {
    label: "CO-ADMIN",
    Icon: Handshake,
    className:
      "bg-purple-500/20 text-purple-400 border-purple-500/40 shadow-purple-500/10",
  },
  [ROLES.ASSISTANT]: {
    label: "ASSISTANT",
    Icon: Handshake,
    className:
      "bg-blue-500/20 text-blue-400 border-blue-500/40 shadow-blue-500/10",
  },
  [ROLES.ALLY_HEAD]: {
    label: "ALLY HEAD",
    Icon: ShieldCheck,
    className: "bg-red-500/20 text-red-400 border-red-500/40 shadow-red-500/10",
  },
  [ROLES.ALLY_GENERAL]: {
    label: "ALLY GENERAL",
    Icon: Star,
    className:
      "bg-indigo-500/20 text-indigo-400 border-indigo-500/40 shadow-indigo-500/10",
  },
  [ROLES.RAID_CALLER]: {
    label: "RAID CALLER",
    Icon: Megaphone,
    className:
      "bg-rose-500/20 text-rose-400 border-rose-500/40 shadow-rose-500/10",
  },
  [ROLES.CP_LEADER]: {
    label: "CP LEADER",
    Icon: Swords,
    className:
      "bg-emerald-500/20 text-emerald-400 border-emerald-500/40 shadow-emerald-500/10",
  },
  [ROLES.MEMBER]: {
    label: "MEMBER",
    Icon: Shield,
    className: "bg-slate-800 text-slate-400 border-slate-700",
  },
};
