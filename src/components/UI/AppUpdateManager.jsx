import { onValue, ref } from "firebase/database";
import { useEffect } from "react";

import { APP_UPDATE_POLICY_PATH, parseUpdatePolicy } from "../../constants/appUpdates";
import { db } from "../../services/firebase";
import { createReleaseController } from "../../services/releaseController";
import useAppUpdateStore from "../../store/useAppUpdateStore";

export default function AppUpdateManager() {
  useEffect(() => {
    const controller = import.meta.env.PROD ? createReleaseController({
      current: import.meta.env.VITE_BUILD_ID,
      notify: useAppUpdateStore.setState,
    }) : null;
    useAppUpdateStore.setState({
      check: () => controller?.check(),
      update: () => controller?.update(),
    });
    const unsubscribe = onValue(ref(db, APP_UPDATE_POLICY_PATH), (snapshot) => {
      const policy = parseUpdatePolicy(snapshot.val());
      useAppUpdateStore.setState({ policy, policyStatus: policy ? "ready" : "error" });
      controller?.setPolicy(policy);
    }, () => {
      // A missing node (successful read) uses defaults; a denied read stays manual-only.
      useAppUpdateStore.setState({ policy: null, policyStatus: "error" });
      controller?.setPolicy(null);
    });
    return () => {
      unsubscribe();
      controller?.dispose();
    };
  }, []);
  return null;
}
