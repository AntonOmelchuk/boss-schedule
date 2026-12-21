const Card = ({ title, value }) => {
  return (
    <div className="grid grid-rows-[1fr_auto_1fr] justify-items-center gap-2
      bg-slate-900/40 border border-slate-800 rounded-xl p-4 text-center">
      <span className="text-base text-slate-400 uppercase font-semibold">
        {title}
      </span>
      <div className="text-3xl font-extrabold text-sky-400 tabular-nums">{value}</div>
    </div>
  );
};

export default Card;
