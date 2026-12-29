const Card = ({ title, value }) => {
  return (
    <div className="flex min-w-0 flex-col items-center justify-center gap-2
      bg-slate-900/40 border border-slate-800 rounded-xl px-2 py-3 sm:p-4 text-center">
      <span className="text-xs sm:text-base text-slate-400 uppercase font-semibold leading-snug wrap-anywhere">
        {title}
      </span>
      <div className="text-3xl font-extrabold text-sky-400 tabular-nums">{value}</div>
    </div>
  );
};

export default Card;
