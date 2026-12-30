export default function ClanBoardSkeleton({ label }) {
  return (
    <div role="status" aria-busy="true" aria-label={label} className="space-y-5">
      <div aria-hidden="true" className="rounded-2xl border border-slate-800 bg-slate-900 p-4
        flex flex-wrap gap-3 motion-safe:animate-pulse">
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="w-32 h-14 rounded-xl bg-slate-800/80" />
        ))}
        <div className="flex flex-wrap gap-2 items-center">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="h-7 w-20 rounded-md bg-slate-800/70" />
          ))}
        </div>
      </div>
      <div aria-hidden="true" className="flex gap-4 overflow-hidden pb-4 items-start min-h-[60vh]
        motion-safe:animate-pulse">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="shrink-0 flex-1 basis-96 min-w-75 rounded-2xl border
            border-slate-800 bg-slate-900 p-3.5 space-y-3">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
              <div className="size-8 rounded bg-slate-700/70" />
              <div className="h-4 w-28 rounded bg-slate-700/70" />
            </div>
            {Array.from({ length: 4 }, (_, row) => (
              <div key={row} className="rounded-xl border border-slate-800 p-3
                flex items-center gap-3">
                <div className="size-6 rounded bg-slate-700/70" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-2/3 rounded bg-slate-700/70" />
                  <div className="h-2.5 w-1/2 rounded bg-slate-800" />
                </div>
                <div className="w-12 h-7 rounded bg-slate-800" />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
