import { ChevronDown } from "lucide-react";

const field = "block h-12 min-w-0 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 " +
  "text-base leading-6 text-white outline-none transition focus:border-amber-400 focus:ring-2 " +
  "focus:ring-amber-400/20 disabled:opacity-50 disabled:cursor-not-allowed";

export default function IdentityField({ children, ...props }) {
  if (!children) return <input {...props} className={field} />;
  return (
    <div className="relative">
      <select {...props} className={`${field} appearance-none cursor-pointer truncate pr-12`}>
        {children}
      </select>
      <ChevronDown aria-hidden="true" size={18}
        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" />
    </div>
  );
}
