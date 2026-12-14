import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth, signInAnonymously } from "firebase/auth";
import {
  get, getDatabase, onValue, push, ref, remove, runTransaction, serverTimestamp, set, update,
} from "firebase/database";

import { db } from "../../services/firebase";
import { getPublicationTime, LISTING_TYPES } from "./marketplace";

const MARKETPLACE_PATH = "marketplaceListings";
const GUEST_APP_NAME = "marketplace-guest";

function getGuestApp() {
  return getApps().find((app) => app.name === GUEST_APP_NAME) || initializeApp(getApp().options, GUEST_APP_NAME);
}

export function getGuestAuth() {
  return getAuth(getGuestApp());
}

export async function continueAsGuest() {
  const auth = getGuestAuth();
  await auth.authStateReady();
  return auth.currentUser || (await signInAnonymously(auth)).user;
}

function isListing(listing) {
  return listing &&
    Object.values(LISTING_TYPES).includes(listing.type) &&
    typeof listing.ownerUid === "string" &&
    Number.isFinite(listing.createdAt) && listing.createdAt > 0 && listing.createdAt <= 8.64e15 &&
    listing.contacts && typeof listing.contacts === "object" &&
    listing.items && typeof listing.items === "object" &&
    Object.values(listing.items).length > 0 &&
    Object.values(listing.items).every((item) => typeof item?.name === "string");
}

export function subscribeToListings(onListings, onError) {
  return onValue(ref(db, MARKETPLACE_PATH), (snapshot) => {
    const listings = [];
    snapshot.forEach((child) => {
      const listing = child.val();
      if (isListing(listing)) listings.push({ ...listing, id: child.key });
    });
    onListings(listings);
  }, onError);
}

function getListingRef(user, id) {
  const database = user.isAnonymous ? getDatabase(getGuestApp()) : db;
  return ref(database, id ? `${MARKETPLACE_PATH}/${id}` : MARKETPLACE_PATH);
}

export async function createListing(user, payload) {
  await set(push(getListingRef(user)), {
    ...payload,
    ownerUid: user.uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateListing(user, id, payload, updatedAt = null) {
  await update(getListingRef(user, id), { ...payload, updatedAt: updatedAt ?? serverTimestamp() });
}

export async function refreshListingPublication(user, id) {
  await update(getListingRef(user, id), {
    publishedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function deleteListing(user, id) {
  await remove(getListingRef(user, id));
}

export async function deleteExpiredListings() {
  const listings = ref(db, MARKETPLACE_PATH);
  const snapshot = await get(listings);
  const cutoff = Date.now() - 30 * 86_400_000;
  const expired = [];
  snapshot.forEach((item) => {
    if (getPublicationTime(item.val()) < cutoff) expired.push(item.ref);
  });

  let deleted = 0;
  for (const listing of expired) {
    const result = await runTransaction(listing, (current) => {
      if (current === null || getPublicationTime(current) < cutoff) return null;
    }, { applyLocally: false });
    if (result.committed) deleted++;
  }
  return deleted;
}
