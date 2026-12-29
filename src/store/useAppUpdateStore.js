import { create } from "zustand";

import { INITIAL_RELEASE_STATE } from "../services/releaseController";

const useAppUpdateStore = create(() => ({
  ...INITIAL_RELEASE_STATE,
  policy: null,
  policyStatus: "loading",
  check: () => {},
  update: () => {},
}));

export default useAppUpdateStore;
