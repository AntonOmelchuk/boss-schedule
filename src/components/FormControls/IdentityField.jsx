import NativeSelect from "../UI/NativeSelect";

const field = "block h-12 min-w-0 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 " +
  "text-base leading-6 text-white outline-none transition focus:border-amber-400 focus:ring-2 " +
  "focus:ring-amber-400/20 disabled:opacity-50 disabled:cursor-not-allowed";

export default function IdentityField({ children, ...props }) {
  if (!children) return <input {...props} className={field} />;
  return (
    <NativeSelect wrapperClassName="w-full" {...props} className={`${field} cursor-pointer truncate`}>
      {children}
    </NativeSelect>
  );
}
