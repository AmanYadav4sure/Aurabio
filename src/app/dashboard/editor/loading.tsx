export default function EditorLoading() {
  return (
    <div className="flex h-[calc(100dvh-4rem)] min-h-[32rem] min-w-0 flex-col overflow-hidden bg-[#0a0a0b]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/8 px-4 py-3">
        <div className="h-4 w-24 animate-pulse rounded bg-white/10" />
        <div className="flex gap-2">
          <div className="h-7 w-14 animate-pulse rounded bg-white/10" />
          <div className="h-7 w-14 animate-pulse rounded bg-white/10" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 border-b border-white/8 px-3 py-2 md:hidden">
        <div className="h-10 animate-pulse rounded-lg bg-white/10" />
        <div className="h-10 animate-pulse rounded-lg bg-white/5" />
      </div>
      <div className="grid min-h-0 min-w-0 flex-1 grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(17rem,20rem)] xl:grid-cols-[14.5rem_minmax(0,1fr)_21rem]">
        <div className="hidden border-r border-white/8 p-3 xl:block">
          <div className="space-y-2">
            {Array.from({ length: 9 }).map((_, index) => (
              <div key={index} className="h-8 animate-pulse rounded bg-white/5" />
            ))}
          </div>
        </div>
        <div className="hidden min-w-0 p-4 md:block md:p-6">
          <div className="mx-auto max-w-[48rem]">
            <div className="h-[calc(100dvh-15rem)] min-h-[520px] animate-pulse rounded-2xl border border-white/10 bg-white/5" />
          </div>
        </div>
        <div className="min-w-0 border-l border-white/8 p-4">
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-10 animate-pulse rounded bg-white/5" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
