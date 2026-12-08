import Link from "next/link";

import { requireAdmin } from "@/lib/server/admin";

export const metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

/**
 * The admin layout authorizes every page beneath it on the server. A signed-out
 * visitor or an account not on the allowlist gets a 404, not a redirect to a
 * hidden route.
 */
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdmin();

  return (
    <div className="min-h-screen bg-[#0b0b0c] text-white">
      <header className="border-b border-white/8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 md:px-6">
          <div className="flex items-center gap-3">
            <Link href="/admin" className="font-mono text-xs tracking-[0.18em] uppercase">
              AuraBio Admin
            </Link>
            <span className="hidden font-mono text-[10px] text-white/30 sm:inline">
              {admin.email ?? admin.userId}
            </span>
          </div>
          <nav aria-label="Admin sections" className="flex items-center gap-1 text-xs">
            {[
              { href: "/admin", label: "Overview" },
              { href: "/admin/reports", label: "Reports" },
              { href: "/admin/feedback", label: "Beta feedback" },
              { href: "/admin/reserved", label: "Reserved names" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-md px-2.5 py-1.5 text-white/60 transition-colors hover:bg-white/8 hover:text-white"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/dashboard"
              className="ml-2 rounded-md border border-white/10 px-2.5 py-1.5 text-white/50 hover:text-white"
            >
              Dashboard
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 md:px-6">{children}</main>
    </div>
  );
}
