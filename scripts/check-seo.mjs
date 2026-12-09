/** Check crawlable output after a deploy: node scripts/check-seo.mjs https://aurabio.app */
const base = new URL((process.argv[2] ?? "https://aurabio.app").replace(/\/$/, ""));
const routes = ["/", "/explore", "/features", "/templates", "/pricing", "/comparison", "/leaderboard", "/privacy", "/terms"];
const failures = [];
const titles = new Set();
const descriptions = new Set();

function tagContent(html, tag, attribute, value) {
  const tags = html.match(new RegExp(`<${tag}\\b[^>]*>`, "gi")) ?? [];
  return tags.find((item) => new RegExp(`\\b${attribute}=["']${value}["']`, "i").test(item))?.match(/\bcontent=["']([^"']*)["']/i)?.[1];
}

for (const route of routes) {
  const url = new URL(route, base).toString();
  try {
    const response = await fetch(url, { redirect: "manual" });
    const html = await response.text();
    const canonical = html.match(/<link\b[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["']/i)?.[1];
    const title = html.match(/<title>([^<]+)<\/title>/i)?.[1];
    const description = tagContent(html, "meta", "name", "description");
    const ogUrl = tagContent(html, "meta", "property", "og:url");
    const jsonLd = [...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
    let structuredDataValid = true;
    for (const [, value] of jsonLd) {
      try { JSON.parse(value); } catch { structuredDataValid = false; }
    }
    const checks = {
      status: response.status === 200,
      title: Boolean(title && !titles.has(title)),
      description: Boolean(description && !descriptions.has(description)),
      h1: (html.match(/<h1\b/gi) ?? []).length === 1,
      main: (html.match(/<main\b/gi) ?? []).length === 1,
      canonical: Boolean(canonical && new URL(canonical).pathname === route && (base.hostname === "localhost" || new URL(canonical).origin === base.origin)),
      ogUrl: ogUrl === canonical,
      structuredData: structuredDataValid,
      indexable: !/noindex/i.test(response.headers.get("x-robots-tag") ?? "") && !/<meta\b[^>]*name=["']robots["'][^>]*noindex/i.test(html),
    };
    if (title) titles.add(title);
    if (description) descriptions.add(description);
    for (const [name, passed] of Object.entries(checks)) if (!passed) failures.push(`${route}: ${name}`);
    console.log(`${Object.values(checks).every(Boolean) ? "PASS" : "FAIL"} ${route}`);
  } catch (error) {
    failures.push(`${route}: ${error.message}`);
  }
}

const [robots, sitemap] = await Promise.all([
  fetch(new URL("/robots.txt", base)).catch(() => null),
  fetch(new URL("/sitemap.xml", base)).catch(() => null),
]);
if (robots?.status !== 200 || !(await robots.text()).includes("Sitemap:")) failures.push("robots.txt");
if (sitemap?.status !== 200 || !(await sitemap.text()).includes("<urlset")) failures.push("sitemap.xml");
if (failures.length) {
  console.error(`SEO check failed:\n${failures.map((item) => `- ${item}`).join("\n")}`);
  process.exitCode = 1;
} else {
  console.log("SEO check passed");
}
