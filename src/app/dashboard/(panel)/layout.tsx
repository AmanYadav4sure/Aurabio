import Link from "next/link";
import { cacheLife } from "next/cache";
import { DashboardMobileNav } from "@/components/dashboard/dashboard-mobile-nav";
import { DashboardNav } from "@/components/dashboard/dashboard-nav";
import "./dashboard-theme.css";

async function getCopyrightYear() {
  "use cache";
  cacheLife("hours");
  return new Date().getFullYear();
}

export default async function DashboardPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const year = await getCopyrightYear();
  return (
    <div
      data-dashboard-shell
      className="relative min-h-dvh"
    >
      <div className="mx-auto grid w-full max-w-[1920px] lg:grid-cols-[232px_minmax(0,1fr)]">
        <div className="px-4 pt-4 lg:hidden">
          <DashboardMobileNav />
        </div>
        <aside className="hidden border-r border-[#dce5d1] px-3 py-6 lg:block">
          <div className="sticky top-20">
            <DashboardNav />
          </div>
        </aside>
        <div className="min-w-0 px-4 py-6 sm:px-6 lg:px-8 xl:px-10">
          {children}
          <footer className="mt-10 flex flex-wrap gap-x-5 gap-y-2 border-t border-current/10 pt-4 text-xs opacity-60">
            <span>© {year} AuraBio</span>
            <Link href="/privacy" className="hover:underline">
              Privacy
            </Link>
            <Link href="/terms" className="hover:underline">
              Terms
            </Link>
            <Link href="/#faq" className="hover:underline">
              Help
            </Link>
          </footer>
        </div>
      </div>
    </div>
  );
}
