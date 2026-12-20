import { getAuth, signInWithCustomToken, signOut } from "firebase/auth";
import { create } from "zustand";
import { persist } from "zustand/middleware";

import { BASE_URL } from "../constants/general";
import { ROLES } from "../constants/roles";

function normalizeUser(user) {
  return user?.role === "CO-ADMIN" ? { ...user, role: ROLES.CO_ADMIN } : user;
}

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isAuthenticating: false,
      authError: null,

      loginWithDiscord: async (code) => {
        if (get().isAuthenticating) return null;

        set({ isAuthenticating: true, authError: null });

        try {
          const response = await fetch(`${BASE_URL}/api/auth/discord`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ code }),
          });

          if (!response.ok) {
            const errData = await response.json();
            throw new Error(errData.detail || "Authentication failed");
          }

          const data = await response.json();

          if (!data.token || !data.user?.discord_id) throw new Error("Missing sign-in credentials.");
          const auth = getAuth();
          const credential = await signInWithCustomToken(auth, data.token);
          if (credential.user.uid !== data.user.discord_id) {
            await signOut(auth);
            throw new Error("Firebase user does not match the Discord profile.");
          }
          const user = normalizeUser(data.user);

          set({
            user,
            isAuthenticated: true,
            isAuthenticating: false,
            authError: null,
          });

          return user;
        } catch (err) {
          console.error("Zustand Discord Auth Error:", err);
          set({
            authError: err.message,
            isAuthenticating: false,
            isAuthenticated: false,
          });
          throw err;
        }
      },

      updateProfile: (updatedFields, discordId) =>
        set((state) => ({
          user: state.user?.discord_id === discordId
            ? normalizeUser({ ...state.user, ...updatedFields })
            : state.user,
        })),

      logout: async () => {
        try {
          const auth = getAuth();
          await signOut(auth);
        } catch (e) {
          console.error("Firebase SignOut error:", e);
        }

        set({
          user: null,
          isAuthenticated: false,
          authError: null,
          isAuthenticating: false,
        });
      },
    }),
    {
      name: "auth_storage",
      version: 1,
      migrate: (state) => ({ user: normalizeUser(state?.user), isAuthenticated: Boolean(state?.isAuthenticated) }),
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);

export default useAuthStore;
