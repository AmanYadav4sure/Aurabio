import Link from "next/link";
import { notFound } from "next/navigation";

import { ProfileRenderer } from "@/components/profile/profile-renderer";
import { createEmptyProfileDocument, normalizeProfileDocument } from "@/lib/profile-document";

export const metadata = { title: "Shared template", robots: { index: false, follow: false } };
export const instant = false;

export default async function SharedTemplatePage({ searchParams }: { searchParams: Promise<{ data?: string }> }) {
  const raw = (await searchParams).data;
  if (!raw || raw.length > 12_000) notFound();
  let name = "Community design";
  let theme: unknown;
  try {
    const parsed = JSON.parse(raw) as { name?: unknown; theme?: unknown };
    if (!parsed.theme || typeof parsed.theme !== "object" || Array.isArray(parsed.theme)) notFound();
    name = typeof parsed.name === "string" ? parsed.name.slice(0, 50) : name;
    theme = parsed.theme;
  } catch { notFound(); }

  const base = createEmptyProfileDocument();
  const preview = normalizeProfileDocument({
    ...base, displayName: "Your Name", username: "yourname",
    headline: name, bio: "A shared AuraBio appearance. Make it yours.", theme,
  });
  const download = `data:application/json;charset=utf-8,${encodeURIComponent(JSON.stringify({ name, theme: preview.theme }))}`;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div><p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Shared template</p><h1 className="mt-2 text-3xl font-semibold">{name}</h1></div>
        <div className="flex flex-wrap gap-2">
          <a href={download} download="aurabio-template.json" className="rounded-lg bg-foreground px-4 py-2 text-sm font-semibold text-background">Download template</a>
          <Link href="/dashboard/templates" className="rounded-lg border px-4 py-2 text-sm">Upload in My designs</Link>
        </div>
      </div>
      <div className="mx-auto max-w-md overflow-hidden rounded-2xl shadow-xl"><ProfileRenderer document={preview} interactive={false} /></div>
    </div>
  );
}
