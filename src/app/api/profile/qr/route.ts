import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { z } from "zod";

import { profileUrl } from "@/lib/urls";
import { getSql } from "@/lib/db";

const handleSchema = z.string().min(3).max(30);

/**
 * Printable QR for a published profile. Rendered here rather than in the
 * browser so the SVG downloads cleanly and the link always comes from the
 * canonical URL builder. Drafts never produce a code.
 */
export async function GET(request: Request) {
  const username = new URL(request.url).searchParams.get("username") ?? "";
  const parsed = handleSchema.safeParse(username.toLowerCase());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid handle." }, { status: 400 });
  }

  let rows: unknown[] = [];
  try {
    rows = (await getSql()`
      select 1 from profiles
      where lower(username) = ${parsed.data} and is_published and is_visible
        and coalesce(moderation_status, 'active') = 'active'
      limit 1
    `) as unknown as unknown[];
  } catch (error) {
    if (
      typeof error !== "object" ||
      error === null ||
      !("code" in error) ||
      (error as { code?: string }).code !== "42703"
    ) {
      throw error;
    }
    rows = (await getSql()`
      select 1 from profiles
      where lower(username) = ${parsed.data} and is_published and is_visible
      limit 1
    `) as unknown as unknown[];
  }

  if (rows.length === 0) {
    return NextResponse.json(
      { error: "Publish the profile before sharing a code." },
      { status: 404 },
    );
  }

  const svg = await QRCode.toString(profileUrl(parsed.data), {
    type: "svg",
    margin: 1,
    width: 512,
    errorCorrectionLevel: "M",
    color: { dark: "#000000", light: "#ffffff" },
  });

  return new NextResponse(svg, {
    headers: {
      "content-type": "image/svg+xml; charset=utf-8",
      "content-disposition": `attachment; filename="${parsed.data}-qr.svg"`,
      "cache-control": "public, max-age=300",
    },
  });
}
