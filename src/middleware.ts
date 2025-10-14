// filepath: src/middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

// Paths that require premium access (your originals)
const PREMIUM_PATHS = ["/search", "/career/"];

// Public paths that should bypass all auth checks
const PUBLIC_PATHS = [
  "/login",
  "/signed-out",
  "/dashboard",
  "/dashboard/",
  "/_next",          // static assets
  "/api/public",     // your public APIs (if any)
  "/favicon.ico",
];

export async function middleware(request: NextRequest) {
  const { pathname, href } = request.nextUrl;

  // 0) Allowlist public routes immediately
  const isPublicPath = PUBLIC_PATHS.some(
    (p) => pathname === p || pathname.startsWith(p)
  );
  if (isPublicPath) return NextResponse.next();

  // 2) Premium gates (your existing logic)
  const isPremiumPath = PREMIUM_PATHS.some(
    (p) => pathname === p || pathname.startsWith(p)
  );
  if (isPremiumPath) {
    const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });

    // Not authenticated -> go to login
    if (!token) {
      const url = new URL("/login", request.url);
      url.searchParams.set("callbackUrl", href);
      return NextResponse.redirect(url);
    }

    // Authenticated but not premium -> send to pricing
    const role = (token as any)?.role;
    const isPremiumUser = role === "premium1" || role === "premium2" || role === "admin";
    if (!isPremiumUser) {
      const url = new URL("/#pricing", request.url);
      url.searchParams.set("message", "premium-required");
      return NextResponse.redirect(url);
    }
  }

  // 3) Otherwise allow the request
  return NextResponse.next();
}

// Only run on the routes we care about.
// IMPORTANT: Include "/" to protect homepage.
// Do NOT include /api/auth or static/image routes.
export const config = {
  matcher: [
    "/search/:path*",
    "/career/:path*",
    "/dashboard/:path*", // still explicitly matched, but allowed via PUBLIC_PATHS above
  ],
};
