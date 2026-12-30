import { LANGUAGES } from "../../constants/general";

export default function ContentCountBadge({ count, language }) {
  if (count <= 0) return null;
  const label = language === LANGUAGES.UA ? `Нових: ${count}` : `New: ${count}`;
  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      className="pointer-events-none absolute -right-2.5 -top-2.5 z-10 min-w-4 h-4 px-1
        rounded-full border border-slate-950 bg-rose-500 text-white font-bold text-[9px]
        leading-[14px] text-center tabular-nums shadow-sm whitespace-nowrap"
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}
