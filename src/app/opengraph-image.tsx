import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { siteConfig } from "@/config/site";

export const alt = `${siteConfig.name}: ${siteConfig.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const mark = await readFile(join(process.cwd(), "public", "brand", "aura-mark.svg"));
  const markSrc = `data:image/svg+xml;base64,${mark.toString("base64")}`;
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: 72,
          backgroundColor: "#153d1b",
          backgroundImage: "linear-gradient(120deg, #153d1b 0%, #245d24 100%)",
          color: "#f8f8ef",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          {/* ImageResponse supports data URLs for local SVG brand assets. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={markSrc} alt="" width={72} height={72} />
          <div style={{ display: "flex", fontSize: 42, fontWeight: 800, letterSpacing: "-0.05em" }}>
            <span>Aura</span><span style={{ color: "#c9dc83" }}>Bio</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div
            style={{
              display: "flex",
              fontSize: 76,
              fontWeight: 700,
              lineHeight: 1.05,
              letterSpacing: "-0.03em",
            }}
          >
            {siteConfig.tagline}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 30,
              color: "#e2ead9",
              maxWidth: 900,
            }}
          >
            Your links, music, work and personality in one living profile.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 22,
            color: "#c9dc83",
          }}
        >
          <div>{siteConfig.profileDomain}</div>
          <div>{siteConfig.url.replace(/^https?:\/\//, "")}</div>
        </div>
      </div>
    ),
    size,
  );
}
