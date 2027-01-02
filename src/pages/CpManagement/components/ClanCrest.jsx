import { useMemo, useState } from "react";

import { crestSources } from "../../../utils/clanCrests";

const ClanCrest = ({ allyCrest, crest, combinedCrest, crestMode, large = false, fallback = null }) => {
  const sources = useMemo(() => crestSources({ allyCrest, crest, combinedCrest, crestMode }),
    [allyCrest, crest, combinedCrest, crestMode]);
  const [failedCombined, setFailedCombined] = useState(null);
  const [failedAlly, setFailedAlly] = useState(null);
  const [failedClan, setFailedClan] = useState(null);
  const combined = sources.combined && sources.combined !== failedCombined;
  const left = sources.ally && sources.ally !== failedAlly;
  const right = sources.clan && sources.clan !== failedClan;
  if (!combined && !left && !right) return fallback;

  return (
    <div className="flex items-center shrink-0 border border-slate-700/80 rounded bg-slate-950 p-0.5 shadow-sm">
      {combined ? (
        <img referrerPolicy="no-referrer" src={sources.combined} alt="Alliance and Clan Crest"
          onError={() => setFailedCombined(sources.combined)}
          className={`${large ? "h-6 max-w-24" : "h-4 max-w-16"} w-auto object-contain [image-rendering:pixelated]`} />
      ) : (
        <>
          {left && (
            <img referrerPolicy="no-referrer" src={sources.ally} alt="Alliance Crest"
              onError={() => setFailedAlly(sources.ally)}
              className={`${large ? "w-3 h-6" : "w-2 h-4"} [image-rendering:pixelated]`} />
          )}
          {right && (
            <img referrerPolicy="no-referrer" src={sources.clan} alt="Clan Crest"
              onError={() => setFailedClan(sources.clan)}
              className={`${large ? "size-6" : "size-4"} [image-rendering:pixelated]`} />
          )}
        </>
      )}
    </div>
  );
};

export default ClanCrest;
