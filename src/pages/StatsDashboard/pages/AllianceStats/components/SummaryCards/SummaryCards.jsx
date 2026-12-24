import { Flame, Gem, Swords, Trophy } from "lucide-react";

import SummaryCard from "../../../../../../components/SummaryCard/SummaryCard";
import useTranslation from "../../../../../../hooks/useTranslation";

const SummaryCards = ({ summary, weekly }) => {
  const { t } = useTranslation();
  const { totalEvents, mvp, peak, avgTurnout } = summary;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full mb-8">
      <SummaryCard
        title={t.summaryCards.totalEventsTitle}
        icon={<Gem size="1em" className="inline" />}
        value={totalEvents}
        subtext={t.summaryCards.totalEventsSubtext}
        valueColor="text-sky-400"
      />

      <SummaryCard
        title={weekly ? t.summaryCards.mvpCpTitle : t.summaryCards.periodMvp}
        icon={<Flame size="1em" className="inline" />}
        value={mvp || "—"}
        subtext={t.summaryCards?.mvpCpSubtext}
        valueColor="text-emerald-400"
      />

      <SummaryCard
        title={t.summaryCards.peakRecordTitle}
        icon={<Trophy size="1em" className="inline" />}
        value={peak.players}
        valueUnit={t.summaryCards.peakRecordUnit}
        subtext={<span title={peak.label}>{peak.label}</span>}
        valueColor="text-purple-400"
      />

      <SummaryCard
        title={weekly ? t.summaryCards.avgTurnoutTitle : t.summaryCards.periodAverage}
        icon={<Swords size="1em" className="inline" />}
        value={avgTurnout}
        valueUnit={t.summaryCards.avgTurnoutUnit}
        subtext={t.summaryCards.avgTurnoutSubtext}
        valueColor="text-amber-400"
      />
    </div>
  );
};

export default SummaryCards;
