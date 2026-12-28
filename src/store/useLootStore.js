import { create } from "zustand";
import { persist } from "zustand/middleware";

import { fetchAllianceParties } from "../services/allianceRoster";
import { createLootDraw } from "../utils/lootHistory";
import { persistedLoot } from "../utils/lootParties";
import { buildPartyOptions, customParty } from "../utils/partySelection";

let rollTimer;

export const canDrawLoot = (state) =>
  !state.isLoadingParties && !state.partiesError && !state.isRolling && state.parties.some((p) => p.active);

export const useLootStore = create(
  persist(
    (set, get) => ({
      // --- STATE ---
      parties: [],
      isLoadingParties: true,
      partiesError: null,

      // Lots builder state
      lots: [
        {
          id: `lot-${Date.now()}-1`,
          items: [],
          customText: "",
        },
      ],

      // Distribution results state
      results: [],
      draw: null,
      drawTest: false,
      savedDrawId: null,
      isRolling: false,

      // Simple party randomizer state (mobile mode)
      shuffledParties: [],

      /**
       * Fetch party list from backend API
       */
      fetchParties: async (signal) => {
        set({ isLoadingParties: true, partiesError: null });
        try {
          const timeout = AbortSignal.any && AbortSignal.timeout && signal
            ? AbortSignal.any([signal, AbortSignal.timeout(30000)]) : signal;
          const roster = await fetchAllianceParties(timeout);
          if (signal?.aborted) return;
          set({ parties: buildPartyOptions(roster, get().parties), isLoadingParties: false, shuffledParties: [] });
        } catch {
          if (!signal?.aborted) set({ partiesError: true, isLoadingParties: false });
        }
      },

      addCustomParty: (name) => {
        const { parties, isRolling } = get();
        const party = customParty(name, parties);
        if (!party || isRolling) return false;
        set({ parties: [...parties, party], shuffledParties: [] });
        return true;
      },

      removeCustomParty: (id) => set((state) => ({
        parties: state.parties.filter((party) => !party.custom || party.id !== id),
        shuffledParties: [],
      })),

      setParties: (partiesList) =>
        set({
          parties: partiesList.map((p) => ({
            ...p,
            active: p.active !== undefined ? p.active : true,
          })),
        }),

      togglePartyActive: (partyId) =>
        set((state) => ({
          shuffledParties: [],
          parties: state.parties.map((p) =>
            p.id === partyId ? { ...p, active: !p.active } : p,
          ),
        })),

      selectAllParties: (activeState = true) =>
        set((state) => ({
          shuffledParties: [],
          parties: state.parties.map((p) => ({ ...p, active: activeState })),
        })),

      // --- ACTIONS: Lots Builder ---

      addLot: () =>
        set((state) => ({
          lots: [
            ...state.lots,
            {
              id: `lot-${Date.now()}-${state.lots.length + 1}`,
              items: [],
              customText: "",
            },
          ],
        })),

      removeLot: (lotId) =>
        set((state) => {
          const filtered = state.lots.filter((l) => l.id !== lotId);
          return {
            lots:
              filtered.length > 0
                ? filtered
                : [{ id: `lot-${Date.now()}`, items: [], customText: "" }],
          };
        }),

      addItemToLot: (lotId, presetItem) =>
        set((state) => {
          const updatedLots = state.lots.map((lot) => {
            if (lot.id !== lotId) return lot;

            const existingItemIndex = lot.items.findIndex(
              (i) => i.id === presetItem.id,
            );
            let updatedItems = [...lot.items];

            if (existingItemIndex > -1) {
              updatedItems[existingItemIndex] = {
                ...updatedItems[existingItemIndex],
                count: updatedItems[existingItemIndex].count + 1,
              };
            } else {
              updatedItems.push({
                ...presetItem,
                count: 1,
              });
            }

            return { ...lot, items: updatedItems };
          });

          // Automatically append new empty lot if current target is the last lot
          const isLastLot = state.lots[state.lots.length - 1].id === lotId;
          if (isLastLot) {
            updatedLots.push({
              id: `lot-${Date.now()}`,
              items: [],
              customText: "",
            });
          }

          return { lots: updatedLots };
        }),

      updateItemCount: (lotId, itemId, delta) =>
        set((state) => ({
          lots: state.lots.map((lot) => {
            if (lot.id !== lotId) return lot;

            const updatedItems = lot.items
              .map((item) => {
                if (item.id !== itemId) return item;
                const newCount = item.count + delta;
                return newCount > 0 ? { ...item, count: newCount } : null;
              })
              .filter(Boolean);

            return { ...lot, items: updatedItems };
          }),
        })),

      removeItemFromLot: (lotId, itemId) =>
        set((state) => ({
          lots: state.lots.map((lot) => {
            if (lot.id !== lotId) return lot;
            return { ...lot, items: lot.items.filter((i) => i.id !== itemId) };
          }),
        })),

      updateLotCustomText: (lotId, text) =>
        set((state) => ({
          lots: state.lots.map((lot) =>
            lot.id === lotId ? { ...lot, customText: text } : lot,
          ),
        })),

      // --- ACTIONS: Randomizer Logic ---

      runLootDistribution: (testMode = false) => {
        if (!canDrawLoot(get())) return;
        const { parties, lots } = get();
        const activeParties = parties.filter((p) => p.active);

        const validLots = lots.filter(
          (l) => l.items.length > 0 || l.customText.trim() !== "",
        );
        if (validLots.length === 0) return;

        set({ isRolling: true });

        // Simulate rolling animation delay
        rollTimer = setTimeout(() => {
          let pool = [...activeParties];
          const calculatedResults = [];

          validLots.forEach((lot, index) => {
            // Reset round pool if all active parties received a lot
            if (pool.length === 0) {
              pool = [...activeParties];
            }

            const rolls = {};
            let highestRoll = -1;
            let winner = null;

            pool.forEach((party) => {
              const rollValue = Math.floor(Math.random() * 100) + 1;
              rolls[party.id] = rollValue;

              if (rollValue > highestRoll) {
                highestRoll = rollValue;
                winner = party;
              }
            });

            // Exclude winner from pool for remaining lots in current round
            pool = pool.filter((p) => p.id !== winner.id);

            calculatedResults.push({
              lotId: lot.id,
              lotNumber: index + 1,
              items: lot.items,
              customText: lot.customText,
              winnerPartyId: winner.id,
              winnerPartyName: winner.name,
              rolls,
            });
          });

          set({
            results: calculatedResults, draw: createLootDraw(activeParties, calculatedResults),
            drawTest: testMode === true, savedDrawId: null, isRolling: false,
          });
        }, 2000);
      },

      shuffleParties: () => {
        if (!canDrawLoot(get())) return;
        const { parties } = get();
        const activeParties = parties.filter((p) => p.active);

        set({ isRolling: true });

        rollTimer = setTimeout(() => {
          // Fisher-Yates shuffle algorithm
          const shuffled = [...activeParties];
          for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
          }

          set({ shuffledParties: shuffled, isRolling: false });
        }, 1500);
      },

      endLootSession: () => {
        clearTimeout(rollTimer);
        set({ ...persistedLoot(get()), drawTest: false, shuffledParties: [], isRolling: false });
      },

      markDrawSaved: (id) => set((state) => state.draw?.id === id ? { savedDrawId: id } : {}),

      resetLootSharing: () => {
        clearTimeout(rollTimer);
        set({
          parties: get().parties.filter((party) => !party.custom),
          lots: [{ id: `lot-${Date.now()}`, items: [], customText: "" }],
          results: [],
          draw: null,
          drawTest: false,
          savedDrawId: null,
          shuffledParties: [],
          isRolling: false,
        });
      },
    }),
    {
      name: "alliance-loot-storage",
      version: 1,
      migrate: persistedLoot,
      partialize: persistedLoot,
    },
  ),
);
