import { onValue, ref } from "firebase/database";
import { Hourglass } from "lucide-react";
import { useEffect, useState } from "react";

import PageBadgeTitle from "../../components/UI/PageBadgeTitle";
import useTranslation from "../../hooks/useTranslation";
import { db } from "../../services/firebase";
import ProofAfkSubmitForm from "./components/ProofAfkSubmitForm";

const PUBLIC_CHECK_FIELDS = ["id", "is_active", "event_name", "expires_at", "duration_seconds", "requires_code"];

const AfkProofPage = () => {
  const { t } = useTranslation();
  const [activeCheck, setActiveCheck] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fields = new Map();
    const receiveField = (field, value) => {
      fields.set(field, value);
      if (fields.size === PUBLIC_CHECK_FIELDS.length) {
        setActiveCheck(Object.fromEntries(fields));
        setIsLoading(false);
      }
    };

    const stops = PUBLIC_CHECK_FIELDS.map((field) =>
      onValue(
        ref(db, `active_proof_check/${field}`),
        (snapshot) => receiveField(field, snapshot.val()),
        (error) => {
          console.error("Failed to fetch AFK check state:", error);
          receiveField(field, null);
        },
      ),
    );
    return () => stops.forEach((stop) => stop());
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-xs text-slate-400 font-medium">
          {t.afkChecker?.loadingCheckStatus}
        </span>
      </div>
    );
  }

  return (
    <div className="py-4 space-y-8">
      <PageBadgeTitle
        badgeText={t.afkChecker?.badgeText}
        title={t.afkChecker?.pageTitle}
        subTitle={t.afkChecker?.pageSubtitle}
        bgColor="bg-amber-500"
      />

      <div className="max-w-xl mx-auto py-8 px-4 space-y-6">
        {!activeCheck || !activeCheck.is_active ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-3 shadow-xl">
            <span className="text-4xl"><Hourglass size="1em" className="inline" /></span>
            <h3 className="text-base font-bold text-white">
              {t.afkChecker?.noActiveCheckTitle}
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              {t.afkChecker?.noActiveCheckSubtitle}
            </p>
          </div>
        ) : (
          <ProofAfkSubmitForm
            key={activeCheck.id}
            activeCheck={activeCheck}
            isExpired={Boolean(activeCheck.expires_at && activeCheck.expires_at <= Date.now())}
          />
        )}
      </div>
    </div>
  );
};

export default AfkProofPage;
