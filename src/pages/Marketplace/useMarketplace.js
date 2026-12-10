import { getAuth, onAuthStateChanged } from "firebase/auth";
import { useEffect, useState } from "react";

import { getGuestAuth, subscribeToListings } from "./marketplaceService";

export default function useMarketplace() {
  const [listings, setListings] = useState([]);
  const [loadState, setLoadState] = useState("loading");
  const [discordUser, setDiscordUser] = useState(null);
  const [guestUser, setGuestUser] = useState(null);

  useEffect(() => subscribeToListings(
    (data) => {
      setListings(data);
      setLoadState("ready");
    },
    () => setLoadState("loadError"),
  ), []);

  useEffect(() => {
    const stopDiscord = onAuthStateChanged(getAuth(), setDiscordUser);
    const stopGuest = onAuthStateChanged(getGuestAuth(), setGuestUser);
    return () => {
      stopDiscord();
      stopGuest();
    };
  }, []);

  function getOwner(listing) {
    if (discordUser?.uid === listing.ownerUid && !discordUser.isAnonymous) return discordUser;
    if (guestUser?.uid === listing.ownerUid && guestUser.isAnonymous) return guestUser;
    return null;
  }

  return { listings, loadState, discordUser, guestUser, getOwner };
}
