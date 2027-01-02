import { useSyncExternalStore } from "react";

import { contentBadgePreference } from "../utils/contentBadgePreference";

export default function useContentBadgePreference() {
  return useSyncExternalStore(contentBadgePreference.subscribe, contentBadgePreference.getSnapshot);
}
