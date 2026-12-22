import { useState } from "react";

const ClanCrest = ({ allyCrest, crest, large = false, fallback = null }) => {
  const [failedAlly, setFailedAlly] = useState(null);
  const [failedClan, setFailedClan] = useState(null);
  const left = allyCrest && allyCrest !== failedAlly;
  const right = crest && crest !== failedClan;
  if (!left && !right) return fallback;

  return (
    <div className="flex items-center shrink-0 border border-slate-700/80 rounded bg-slate-950 p-0.5 shadow-sm">
      {left && (
        <img referrerPolicy="no-referrer" src={allyCrest} alt="Alliance Crest"
          onError={() => setFailedAlly(allyCrest)}
          className={`${large ? "w-3 h-6" : "w-2 h-4"} [image-rendering:pixelated]`} />
      )}
      {right && (
        <img referrerPolicy="no-referrer" src={crest} alt="Clan Crest"
          onError={() => setFailedClan(crest)}
          className={`${large ? "size-6" : "size-4"} [image-rendering:pixelated]`} />
      )}
    </div>
  );
};

export default ClanCrest;
