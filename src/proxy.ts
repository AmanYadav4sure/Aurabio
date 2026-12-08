import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { siteConfig } from "@/config/site";
import { isIpAddress, isPlatformHost, normalizeHostname, resolveHost } from "@/lib/host";

const PROTECTED_PREFIXES = ["/dashboard", "/onboarding"];

export default clerkMiddleware(async (auth, request) => {
  const { pathname } = request.nextUrl;
  const host = normalizeHostname(request.headers.get("host") ?? "");

  // Subdomain profiles are routed inside one application; no per-user deploy.
  // Only a single valid handle label under the configured profile domain is
  // rewritten, and only when the deployment has opted into wildcard DNS.
  if (siteConfig.subdomains) {
    const route = resolveHost(host, siteConfig.profileDomain);

    if (route.kind === "subdomain" && route.username && pathname === "/") {
      const url = request.nextUrl.clone();
      url.pathname = `/${route.username}`;
      return NextResponse.rewrite(url);
    }
  }

  // A verified custom domain only ever renders at its root. The resolver page
  // checks the domain table, so an unverified or foreign host is a 404 rather
  // than another tenant's profile.
  if (
    host &&
    pathname === "/" &&
    !isIpAddress(host) &&
    !isPlatformHost(host, siteConfig.profileDomain)
  ) {
    const url = request.nextUrl.clone();
    url.pathname = `/domain/${encodeURIComponent(host)}`;
    return NextResponse.rewrite(url);
  }

  if (PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
