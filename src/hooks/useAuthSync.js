import { getAuth, onAuthStateChanged } from "firebase/auth";
import { onValue, ref } from "firebase/database";
import { useEffect } from "react";

import { getDiscordSession } from "../services/discordSession";
import { db } from "../services/firebase";
import useAuthStore from "../store/useAuthStore";

export const useAuthSync = () => {
  const { user, updateProfile, logout } = useAuthStore();

  useEffect(() => {
    const auth = getAuth();

    const unsubscribeAuth = onAuthStateChanged(auth, (firebaseUser) => {
      if (!firebaseUser) {
        logout();
      }
    });

    return () => unsubscribeAuth();
  }, [logout]);

  useEffect(() => {
    if (!user?.discord_id) return;

    const userRef = ref(db, `users/${user.discord_id}`);
    let unsubscribeDb;

    let generation = 0;
    const unsubscribeAuth = onAuthStateChanged(getAuth(), async (firebaseUser) => {
      const current = ++generation;
      unsubscribeDb?.();
      if (firebaseUser?.uid !== user.discord_id || firebaseUser.isAnonymous) return;

      try {
        const token = await getDiscordSession(firebaseUser, user.discord_id);
        if (current !== generation) return;
        if (!token) {
          await logout();
          return;
        }
        unsubscribeDb = onValue(userRef, (snapshot) => {
          const data = snapshot.val();
          if (data && current === generation) {
            const { char_name, cp_name, role, is_setup_complete } = data;
            updateProfile({ char_name, cp_name, role, is_setup_complete }, firebaseUser.uid);
          }
        }, (error) => console.error("Could not sync the signed-in user's profile:", error));
      } catch (error) {
        console.error("Could not verify the Discord session:", error);
      }
    });

    return () => {
      generation++;
      unsubscribeAuth();
      unsubscribeDb?.();
    };
  }, [user?.discord_id, updateProfile, logout]);
};
