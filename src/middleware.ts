import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const SESSION_COOKIE = "admin_session";
const ADMIN_PATH = "/admin";
const LOGIN_PATH = "/admin/login";
const SETUP_PATH = "/admin/setup";

/**
 * Middleware to protect /admin routes.
 * - Unauthenticated users can access /admin/login and /admin/setup.
 * - All other /admin/* routes require a valid session.
 * - Visiting /admin/login or /admin/setup with a valid session redirects to /admin.
 * - On auth failure for protected routes, redirects to /admin/login with ?from= return URL.
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isAdminPath = pathname.startsWith(ADMIN_PATH);
  const isLoginPath = pathname === LOGIN_PATH;
  const isSetupPath = pathname === SETUP_PATH;

  if (!isAdminPath) return NextResponse.next();

  // Read session cookie
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  let isAuthenticated = false;

  if (token) {
    try {
      const secret = new TextEncoder().encode(
        process.env.JWT_SECRET ?? "fallback-not-used-in-prod",
      );
      await jwtVerify(token, secret);
      isAuthenticated = true;
    } catch {
      // Token invalid or expired
      isAuthenticated = false;
    }
  }

  // Already logged in and visiting /admin/login or /admin/setup → redirect to /admin
  if (isAuthenticated && (isLoginPath || isSetupPath)) {
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  // Not authenticated and NOT on login or setup page
  if (!isAuthenticated && !isLoginPath && !isSetupPath) {
    // API routes: return 401 JSON instead of redirecting
    if (pathname.startsWith("/admin/api/")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const loginUrl = new URL(LOGIN_PATH, request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

/** Only run middleware on /admin routes. */
export const config = {
  matcher: "/admin/:path*",
};
