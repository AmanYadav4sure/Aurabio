import { DashboardMobileNav } from "@/components/dashboard/dashboard-mobile-nav";
import { DashboardNav } from "@/components/dashboard/dashboard-nav";

export default function DashboardPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="dark relative min-h-[calc(100dvh-12rem)] overflow-hidden bg-[#090b11] text-white">
      <div className="relative mx-auto w-full max-w-[1500px] px-4 py-6 md:px-6 md:py-10 xl:px-10">
        <div className="mb-5 lg:hidden">
          <DashboardMobileNav />
        </div>
        <div className="grid gap-6 lg:grid-cols-[16rem_minmax(0,1fr)] xl:gap-9">
          <aside className="hidden lg:block">
            <div className="sticky top-6 rounded-xl border border-white/10 bg-[#11131b] p-3">
              <div className="px-3 pb-4 pt-3">
                <p className="text-sm font-semibold tracking-tight text-white">Dashboard</p>
              </div>
              <DashboardNav />
            </div>
          </aside>
          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </div>
  );
}
