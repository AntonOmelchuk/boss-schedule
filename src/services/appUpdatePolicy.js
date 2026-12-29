import { ref, set } from "firebase/database";

import { APP_UPDATE_POLICY_PATH, parseUpdatePolicy } from "../constants/appUpdates";
import { db } from "./firebase";

export function saveAppUpdatePolicy(policy) {
  if (!policy || !parseUpdatePolicy(policy)) throw new Error("Invalid update policy");
  return set(ref(db, APP_UPDATE_POLICY_PATH), policy);
}
