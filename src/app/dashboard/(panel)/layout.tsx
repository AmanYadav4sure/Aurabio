import { DashboardMobileNav } from "@/components/dashboard/dashboard-mobile-nav";
import { DashboardNav } from "@/components/dashboard/dashboard-nav";

export default function DashboardPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="dark min-h-[calc(100dvh-12rem)] bg-[#0d0d0f] text-white">
      <div className="mx-auto w-full max-w-[1400px] px-4 py-8 md:px-6 md:py-10">
        <div className="mb-4 lg:hidden">
          <DashboardMobileNav />
        </div>
        <div className="grid gap-6 lg:grid-cols-[15rem_minmax(0,1fr)]">
          <aside className="hidden lg:block">
            <div className="sticky top-6 rounded-2xl border border-white/8 bg-white/[0.025] p-3">
              <DashboardNav />
            </div>
          </aside>
          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </div>
  );
}
