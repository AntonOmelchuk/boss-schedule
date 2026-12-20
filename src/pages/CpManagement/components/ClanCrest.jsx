const ClanCrest = ({ allyCrest, crest }) => {
  if (!allyCrest && !crest) return null;
  return (
    <div
      className="flex items-center shrink-0 border border-slate-700/80 rounded
      bg-slate-950 p-0.5 shadow-sm"
    >
      {allyCrest && (
        <img
          referrerPolicy="no-referrer"
          src={allyCrest}
          alt="Alliance Crest"
          className="w-2 h-4 object-contain image-rendering-pixelated"
        />
      )}
      {crest && (
        <img
          referrerPolicy="no-referrer"
          src={crest}
          alt="Clan Crest"
          className="w-4 h-4 object-contain image-rendering-pixelated"
        />
      )}
    </div>
  );
};

export default ClanCrest;
