const SummaryCard = ({
  title,
  icon,
  value,
  valueUnit,
  subtext,
  valueColor = "text-sky-400",
}) => {
  return (
    <div
      className="bg-slate-900/40 backdrop-blur-md border border-slate-800
      min-w-0 rounded-2xl p-3 text-left shadow-xl flex flex-col md:justify-between md:p-5 md:text-center"
    >
      <div className="flex items-start justify-between gap-1">
        <span className="wrap-anywhere text-xs font-semibold text-slate-400 md:text-sm md:uppercase
          md:tracking-wider 2xl:text-xl">
          {title}
        </span>
        <span className="hidden shrink-0 text-base md:block">{icon}</span>
      </div>
      <div className="mt-1 min-w-0 md:mt-2">
        <div
          className={`wrap-anywhere text-2xl font-extrabold tabular-nums ${valueColor}
            md:truncate md:text-xl md:normal-nums 2xl:text-4xl`}
        >
          {value}{" "}
          {valueUnit && (
            <span className="text-xs font-normal text-slate-400 md:text-xl">
              {valueUnit}
            </span>
          )}
        </div>
        <div className="mt-1 wrap-anywhere text-xs text-slate-400 md:truncate">{subtext}</div>
      </div>
    </div>
  );
};

export default SummaryCard;
