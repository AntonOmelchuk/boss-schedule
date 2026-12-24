// import { Flag, Skull, Swords, Trophy } from "lucide-react";
import antharasIcon from "../assets/epic/antharas.png";
import baiumIcon from "../assets/epic/baium.png";
import coreIcon from "../assets/epic/core-upd.png";
import frintezzaIcon from "../assets/epic/frintezza-upd.png";
import orfenIcon from "../assets/epic/orfen-upd.png";
import qaIcon from "../assets/epic/qa.png";
import valakasIcon from "../assets/epic/valakas-upd.png";
import zakenIcon from "../assets/epic/zaken.png";
import { apiBaseUrl } from "./deployment";

/**
 * @file constants.js
 * @description Global application constants including timing configurations, supported languages,
 * UI filtering categories, in-game event types, emoji indicators, and alliance relationships.
 */

/**
 * Standard frequency (in milliseconds) used for ticking UI timers and calculating countdowns.
 * @type {number}
 */
export const UPDATE_INTERVAL_MS = 1000;

/**
 * Supported localization codes utilized by the translation engine.
 * @type {Object}
 * @property {string} EN - English language identifier.
 * @property {string} UA - Ukrainian language identifier.
 */
export const LANGUAGES = {
  EN: "en",
  UA: "ua",
};

export const BASE_URL = apiBaseUrl(globalThis.location?.origin, import.meta.env.VITE_API_URL);

export const TIME_FILTERS = {
  AllTime: "allTime",
  Today: "today",
};

/**
 * High-level grouping categories used for structuring and filtering active events on the dashboard.
 * @type {Object}
 * @property {string} Epic - Category token for epic boss occurrences.
 * @property {string} PVP - Category token for global player-versus-player clashes.
 * @property {string} CH - Category token for competitive clan hall capture zones.
 * @property {string} Siege - Category token for massive castle sieges.
 */
export const CATEGORIES = {
  Epic: "epic",
  PVP: "pvpEvents",
  Clan: "clan-events",
  CH: "ch",
  Siege: "siege",
};

/**
 * System-wide identifiers classifying distinct types of milestones or events.
 * @type {Object}
 */
export const EVENT_TYPES = {
  Siege: "siege",
  CH: "ch",
  MTB: "mtb",
  CTB: "ctb",
  EBC: "EBC",
  DM: "DM",
  MTB_FULL: "Multi Team Battle",
  CTB_FULL: "Capture The Base",
  EBC_FULL: "Epic Boss Challenge",
  DM_FULL: "Death Match",
  // Epic Bosses
  QA: "qa",
  QueenAnt: "queen Ant",
  AnQueen: "ant queen",
  Core: "core",
  Orfen: "orfen",
  Zaken: "zaken",
  Tezza: "tezza",
  Frintezaa: "frintezza",
  Baium: "baium",
  Antharas: "antharas",
  Valakas: "valakas",
};

/**
 * Graphic emoji map associating specific event types with illustrative icons on list items.
 * @type {Object.<string, string>}
 */
export const EMOJI_MAP = {
  // Epic Bosses
  [EVENT_TYPES.QA]: qaIcon,
  [EVENT_TYPES.QueenAnt]: qaIcon,
  [EVENT_TYPES.AnQueen]: qaIcon,
  [EVENT_TYPES.Core]: coreIcon,
  [EVENT_TYPES.Orfen]: orfenIcon,
  [EVENT_TYPES.Zaken]: zakenIcon,
  [EVENT_TYPES.Tezza]: frintezzaIcon,
  [EVENT_TYPES.Frintezaa]: frintezzaIcon,
  [EVENT_TYPES.Baium]: baiumIcon,
  [EVENT_TYPES.Antharas]: antharasIcon,
  [EVENT_TYPES.Valakas]: valakasIcon,

  // PvP Events
  [EVENT_TYPES.MTB]: "⚔️",
  [EVENT_TYPES.CTB]: "🚩",
  [EVENT_TYPES.EBC]: "🏆",
  [EVENT_TYPES.DM]: "💀",

  // Castles & Clan Halls
  [EVENT_TYPES.Siege]: "🏰",
  [EVENT_TYPES.CH]: "🏛️",
};

/**
 * Diplomatic alignment levels used to determine custom borders, neon glow highlights,
 * and colored badges depending on clan ownership or political status.
 * @type {Object}
 * @property {string} Enemy - Standard state for declaring direct clan war opponents.
 * @property {string} Alliance - Standard state for marking defensive alliance companions.
 */
export const RELATION = {
  Enemy: "enemy",
  Alliance: "alliance",
};

export const CATEGORIES_STYLE = {
  [CATEGORIES.Epic]: "border-amber-500/30 text-amber-400 bg-amber-500/10",
  [CATEGORIES.Siege]: "border-blue-500/30 text-blue-400 bg-blue-500/10",
  [CATEGORIES.CH]: "border-emerald-500/30 text-emerald-400 bg-emerald-500/10",
  [CATEGORIES.Clan]: "border-violet-500/30 text-violet-400 bg-violet-500/10",
  [CATEGORIES.PVP]: "border-red-500/30 text-red-400 bg-red-500/10",
};

export const MAKE_SCREENSHOT_STATUS = {
  None: "none",
  Progress: "progress",
  Success: "success",
  Error: "error",
};

export const DASHBOARD_TABS = {
  ATTENDANCE: "attendance",
  EPICS: "epics",
};

export const EPIC_COLORS = {
  QueenAnt: "#C46100",
  "Queen Ant": "#C46100",
  "Ant Queen": "#C46100",
  QA: "#C46100",
  AQ: "#C46100",
  Orfen: "#0066CC",
  orfen: "#0066CC",
  Core: "#4CB140",
  core: "#4CB140",
  Zaken: "#005F60",
  zaken: "#005F60",
  Baium: "#C58C00",
  baium: "#C58C00",
  Frintezza: "#a14e9a",
  frintezza: "#a14e9a",
  Tezza: "#a14e9a",
  tezza: "#a14e9a",
  Valakas: "#7D1007",
  valakas: "#7D1007",
  Antharas: "#8A8D90",
  antharas: "#8A8D90",
};

// 'all' | 'treasury' | 'shared'
export const FARMED_EPIC_FILTERS = {
  ALL: "all",
  TREASURY: "treasury",
  SHARED: "shared",
};

export const SORT = {
  DESC: "desc",
  ASC: "asc",
  SORTED: "sorted",
  RANDOM: "random",
  POINTS: "points",
  PRIORITY: "priority",
  VALUE_GB: "gb",
  EPICS_COUNT: "epics",
};

export const WINNER_ICONS = {
  0: "text-amber-400",
  1: "text-slate-300",
  2: "text-orange-500",
};

// Map for epic from backend
export const EPIC_NAME_TO_EVENT_TYPE = {
  QueenAnt: EVENT_TYPES.QA,
  QA: EVENT_TYPES.QA,
  Core: EVENT_TYPES.Core,
  Orfen: EVENT_TYPES.Orfen,
  Zaken: EVENT_TYPES.Zaken,
  Frintezza: EVENT_TYPES.Tezza,
  Tezza: EVENT_TYPES.Tezza,
  Baium: EVENT_TYPES.Baium,
  Antharas: EVENT_TYPES.Antharas,
  Valakas: EVENT_TYPES.Valakas,
};

// Default breakpoints value for Tailwind CSS for useMediaQuery
export const BREAKPOINTS = {
  // Mobile & Tablet
  IS_MOBILE: "(max-width: 767px)",
  IS_TABLET: "(min-width: 768px) and (max-width: 1279px)",

  // Desktop
  IS_DESKTOP: "(min-width: 1280px)",
  IS_LARGE_DESKTOP: "(min-width: 1800px)",
  IS_WIDE_SCREEN: "(min-width: 2500px)",

  // Specific values(for min-width)
  MIN_SM: "(min-width: 640px)",
  MIN_MD: "(min-width: 768px)",
  MIN_LG: "(min-width: 1024px)",
  MIN_XL: "(min-width: 1280px)",
  MIN_2XL: "(min-width: 1536px)",
};

// Epic GB pirce in allinace
export const EPIC_PRICES_GB = {
  Core: 7,
  Orfen: 15,
  QA: 45,
  Zaken: 50,
  Frintezza: 72,
  Baium: 100,
  Antharas: 110,
  Valakas: 200,
};

export const BOSS_ICONS = {
  Antharas: antharasIcon,
  Baium: baiumIcon,
  Core: coreIcon,
  Frintezza: frintezzaIcon,
  Tezza: frintezzaIcon,
  Orfen: orfenIcon,
  "Queen Ant": qaIcon,
  Valakas: valakasIcon,
  Zaken: zakenIcon,
};

export const RESPAWN_DATA_VIEW = {
  GRID: "GRID",
  CALENDAR: "CALENDAR",
};
