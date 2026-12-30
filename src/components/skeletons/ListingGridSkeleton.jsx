export default function ListingGridSkeleton({ label }) {
  return (
    <div role="status" aria-label={label} aria-busy="true" className="market-card-grid">
      {Array.from({ length: 6 }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="rounded-[1.25rem] border border-slate-800 bg-[#0b1120] p-3.5 space-y-3
            motion-safe:animate-pulse"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="h-6 w-20 rounded-md bg-slate-700/70" />
            <div className="h-3 w-24 rounded bg-slate-800" />
          </div>
          <div className="rounded-lg border border-slate-800 p-3 flex items-center gap-3">
            <div className="size-9 shrink-0 rounded-md bg-slate-700/70" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-3 w-3/4 rounded bg-slate-700/70" />
              <div className="h-2.5 w-1/3 rounded bg-slate-800" />
            </div>
          </div>
          <div className="rounded-lg border border-slate-800 p-3 space-y-2">
            <div className="h-2.5 w-12 rounded bg-slate-800" />
            <div className="h-4 w-24 rounded bg-slate-700/70" />
          </div>
          <div className="h-10 rounded-xl bg-slate-800/80" />
        </div>
      ))}
    </div>
  );
}
