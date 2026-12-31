import { create } from "zustand";
import { persist } from "zustand/middleware";

import {
  CATEGORIES,
  LANGUAGES,
  TIME_FILTERS,
} from "../constants/general";

const useAppStore = create(
  persist(
    (set) => ({
      // Initial state
      language: LANGUAGES.EN,
      timeFilter: TIME_FILTERS.AllTime,
      filters: {
        [CATEGORIES.Epic]: true,
        [CATEGORIES.PVP]: true,
        [CATEGORIES.Clan]: true,
        [CATEGORIES.CH]: true,
        [CATEGORIES.Siege]: true,
      },
      events: [], // data from Firebase
      clanPvp: null,
      hasRespawnSnapshot: false,

      selectedCPs: {},

      // Alliance Stats
      statsData: { pareto: [], summary: {} },
      timelineData: { current_snapshot: [], timeline: [] },
      isRespawnLoading: false,
      // Summary Cards
      summaryData: null,
      // Epics Stats
      epicData: null,

      defaultLeadTime: 30, // Default lead time in minutes (for settings slider)
      pushSyncPending: false,
      pushAlerts: {}, // Structure: { "zaken": { leadTimeMinutes: 30 } }
      primeTime: { from: "07:00", to: "23:00" },
      // Actions
      setPrimeTime: (primeTime) => set({ primeTime }),
      setLanguage: (lang) => set({ language: lang }),
      setIsRespawnLoading: (value) => set({ isRespawnLoading: value }),
      setEvents: (events, clanPvp = {}) => set({ events, clanPvp, isRespawnLoading: false, hasRespawnSnapshot: true }),
      setTimeFilter: (timeFilter) => set({ timeFilter }),
      setSelectedCPs: (selectedCPs) => set({ selectedCPs }),

      // PUSH ALERTS ACTIONS
      setDefaultLeadTime: (minutes) =>
        set({ defaultLeadTime: Number(minutes) }),

      setPushAlerts: (pushAlerts) => set({ pushAlerts }),
      setPushSyncPending: (pushSyncPending) => set({ pushSyncPending }),

      // Event filter
      toggleFilter: (key) =>
        set((state) => ({
          filters: { ...state.filters, [key]: !state.filters[key] },
        })),

      // Filter to on/off all checkboxes
      toggleAllFilters: (value) =>
        set((state) => ({
          filters: Object.keys(state.filters).reduce((acc, key) => {
            acc[key] = value;
            return acc;
          }, {}),
        })),
    }),
    {
      name: "tracker-storage",
      // Preserve saved selections while enabling categories introduced after the last visit.
      merge: (saved, current) => ({
        ...current,
        ...saved,
        filters: { ...current.filters, ...saved?.filters },
      }),

      // Important not: partialize save to localStorage only language and filters.
      // Events ignore because we always get data in real time
      partialize: (state) => ({
        language: state.language,
        filters: state.filters,
        timeFilter: state.timeFilter,
        selectedCPs: state.selectedCPs,
        defaultLeadTime: state.defaultLeadTime,
        pushAlerts: state.pushAlerts,
      }),
    },
  ),
);

export default useAppStore;

