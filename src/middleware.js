import { NextResponse } from "next/server";

export function middleware(request) {
  const { pathname } = request.nextUrl;

  // 1. Check Session Cookie
  const sessionCookie = request.cookies.get("stonenox_matrix_session");
  const isAuthenticated = sessionCookie?.value === "root_authenticated_access";

  // 2. Public Static Assets Bypass
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/images") ||
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  // 3. Unauthenticated User Protection -> Force Redirect to /login
  if (!isAuthenticated && pathname !== "/login") {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // 4. Authenticated User Trying to Access /login -> Force Redirect to Home
  if (isAuthenticated && pathname === "/login") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};