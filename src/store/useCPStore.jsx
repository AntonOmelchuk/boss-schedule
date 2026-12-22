import { onValue, ref, remove, update } from "firebase/database";
import { create } from "zustand";

import { BASE_URL } from "../constants/general";
import { fetchAllianceParties } from "../services/allianceRoster";
import { db } from "../services/firebase";
import { allianceProfiles } from "../utils/allianceDirectory";

const useCPStore = create((set) => ({
  cpList: [],
  allianceParties: null,
  clansMap: {},
  cpMetaMap: {},
  isLoading: true,
  error: null,

  // New state for CP players
  playerList: [],
  isLoadingPlayers: false,

  initCpData: ({ alliance = false } = {}) => {
    const controller = new AbortController();
    const { signal } = controller;
    set({ isLoading: true, error: null, allianceParties: null, cpList: [] });

    async function load() {
      if (alliance) {
        try {
          const parties = await fetchAllianceParties(signal);
          if (!signal.aborted) set({ allianceParties: parties, isLoading: false });
          return;
        } catch {
          if (signal.aborted) return;
          // Older deployments and temporary Sheets failures use the original board.
        }
      }
      const res = await fetch(`${BASE_URL}/api/cp-list`, { signal });
      if (!res.ok) throw new Error("Failed to fetch CP list");
      const data = await res.json();
      const names = data.map((cp) => typeof cp === "string" ? cp : cp.name || cp.id);
      if (!signal.aborted) set({ cpList: names, isLoading: false });
    }

    load().catch((err) => {
      if (!signal.aborted) set({ error: err.message, isLoading: false });
    });

    const clansRef = ref(db, "clans");
    const cpMetaRef = ref(db, "cp_meta");

    const unsubClans = onValue(clansRef, (snap) => {
      set({ clansMap: allianceProfiles(snap.val() || {}) });
    });

    const unsubCpMeta = onValue(cpMetaRef, (snap) => {
      set({ cpMetaMap: snap.val() || {} });
    });

    return () => {
      controller.abort();
      unsubClans();
      unsubCpMeta();
    };
  },

  // Action to fetch player list for selected CP
  fetchPlayersForCp: async (cpName) => {
    if (!cpName) {
      set({ playerList: [], isLoadingPlayers: false });
      return;
    }

    set({ isLoadingPlayers: true, playerList: [] });

    try {
      const res = await fetch(
        `${BASE_URL}/api/cp-players?cp=${encodeURIComponent(cpName)}`,
      );

      if (!res.ok) {
        throw new Error(`Server returned status ${res.status}`);
      }

      const players = await res.json();
      set({ playerList: Array.isArray(players) ? players : [] });
    } catch (err) {
      console.error("Failed to load players for CP:", err);
      set({ playerList: [] });
    } finally {
      set({ isLoadingPlayers: false });
    }
  },

  updateCpClan: async (cpName, clanId) => {
    try {
      await update(ref(db, `cp_meta/${cpName}`), {
        clan_id: clanId === "unassigned" ? null : clanId,
        updated_at: Date.now(),
      });
    } catch (err) {
      console.error("Failed to update CP clan:", err);
    }
  },

  updateCpMeta: async (cpName, updatedFields) => {
    try {
      await update(ref(db, `cp_meta/${cpName}`), {
        ...updatedFields,
        updated_at: Date.now(),
      });
    } catch (err) {
      console.error("Failed to update CP meta:", err);
    }
  },

  addClan: async (clanName) => {
    if (!clanName?.trim()) return;
    const cleanName = clanName.trim();
    try {
      await update(ref(db, `clans/${cleanName}`), {
        id: cleanName,
        name: cleanName,
        created_at: Date.now(),
      });
    } catch (err) {
      console.error("Failed to add clan:", err);
    }
  },

  deleteClan: async (clanId) => {
    try {
      await remove(ref(db, `clans/${clanId}`));
    } catch (err) {
      console.error("Failed to delete clan:", err);
    }
  },
}));

export default useCPStore;
