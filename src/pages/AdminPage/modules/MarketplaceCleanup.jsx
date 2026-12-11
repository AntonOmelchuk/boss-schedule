import { useState } from "react";
import toast from "react-hot-toast";

import useTranslation from "../../../hooks/useTranslation";
import { deleteExpiredListings } from "../../Marketplace/marketplaceService";

export default function MarketplaceCleanup() {
  const { t } = useTranslation();
  const labels = t.marketplace;
  const [busy, setBusy] = useState(false);

  async function cleanup() {
    if (!window.confirm(labels.cleanupConfirm)) return;
    setBusy(true);
    try {
      const count = await deleteExpiredListings();
      toast.success(`${labels.removedCount}: ${count}`);
    } catch {
      toast.error(labels.deleteError);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button type="button" onClick={cleanup} disabled={busy}
      className="rounded-xl bg-red-950 px-4 py-3 text-sm font-semibold text-red-200 cursor-pointer disabled:opacity-50">
      {labels.cleanup}
    </button>
  );
}
