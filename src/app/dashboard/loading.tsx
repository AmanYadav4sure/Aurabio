export default function DashboardLoading() {
  return (
    <div className="mx-auto w-full max-w-(--container-page) animate-pulse px-4 py-12 md:px-6 md:py-16">
      <div className="h-3 w-20 rounded bg-muted" />
      <div className="mt-4 h-10 w-72 rounded bg-muted" />
      <div className="mt-3 h-4 w-64 rounded bg-muted" />
      <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="flex flex-col gap-4">
          <div className="h-32 rounded-2xl bg-muted" />
          <div className="h-28 rounded-2xl bg-muted" />
        </div>
        <div className="h-[520px] rounded-2xl bg-muted" />
      </div>
    </div>
  );
}
