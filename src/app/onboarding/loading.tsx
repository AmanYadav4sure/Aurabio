export default function OnboardingLoading() {
  return (
    <div className="flex w-full justify-center px-4 py-12 md:py-20">
      <div className="w-full max-w-xl animate-pulse rounded-2xl border border-border bg-background p-6 shadow-sm sm:p-8">
        <div className="h-3 w-24 rounded bg-muted" />
        <div className="mt-4 flex gap-1.5">
          <div className="h-1 flex-1 rounded bg-muted" />
          <div className="h-1 flex-1 rounded bg-muted" />
          <div className="h-1 flex-1 rounded bg-muted" />
        </div>
        <div className="mt-8 h-11 rounded-xl bg-muted" />
        <div className="mt-4 h-11 rounded-xl bg-muted" />
        <div className="mt-8 h-10 w-40 rounded-lg bg-muted" />
      </div>
    </div>
  );
}
