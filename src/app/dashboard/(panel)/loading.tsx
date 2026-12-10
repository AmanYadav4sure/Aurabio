export default function DashboardPanelLoading() {
  return (
    <div className="space-y-6" aria-label="Loading dashboard">
      <div className="h-8 w-48 rounded bg-current/10" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-20 rounded-xl bg-current/5" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-4">
          <div className="h-32 rounded-xl bg-current/5" />
          <div className="h-24 rounded-xl bg-current/5" />
        </div>
        <div className="h-[400px] rounded-xl bg-current/5" />
      </div>
    </div>
  );
}
