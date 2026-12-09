import { DashboardMobileNav } from "@/components/dashboard/dashboard-mobile-nav";
import { DashboardNav } from "@/components/dashboard/dashboard-nav";

export default function DashboardPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="dark relative min-h-[calc(100dvh-12rem)] overflow-hidden bg-[#090b11] text-white">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[34rem] bg-[radial-gradient(ellipse_at_30%_0%,rgba(112,87,255,.19),transparent_60%),radial-gradient(ellipse_at_85%_10%,rgba(56,189,248,.11),transparent_52%)]" />
      <div className="relative mx-auto w-full max-w-[1500px] px-4 py-6 md:px-6 md:py-10 xl:px-10">
        <div className="mb-5 lg:hidden">
          <DashboardMobileNav />
        </div>
        <div className="grid gap-6 lg:grid-cols-[16rem_minmax(0,1fr)] xl:gap-9">
          <aside className="hidden lg:block">
            <div className="sticky top-6 rounded-[1.5rem] border border-white/10 bg-[#11131b]/90 p-3 shadow-[0_24px_80px_rgba(0,0,0,.2)] backdrop-blur-xl">
              <div className="px-3 pb-4 pt-3">
                <p className="text-sm font-semibold tracking-tight text-white">Your workspace</p>
                <p className="mt-1 text-xs text-white/40">Build your corner of the web.</p>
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
