import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { isAdmin } from "@/lib/admin-store";

export async function proxy(request: NextRequest): Promise<NextResponse> {
  const { pathname } = request.nextUrl;

  const isAdminLogin =
    pathname === "/admin/login" || pathname.startsWith("/admin/login/");
  const isAdminSetupApi = pathname === "/api/admin/setup";
  const isAdminApi =
    !isAdminSetupApi &&
    (pathname === "/api/admin" || pathname.startsWith("/api/admin/"));
  const isAdminPage =
    !isAdminLogin &&
    (pathname === "/admin" || pathname.startsWith("/admin/"));
  const isDashboardPage =
    pathname === "/dashboard" || pathname.startsWith("/dashboard/");

  // Forward pathname so server layouts can enforce route-aware protection without client flashes
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", pathname);

  // Never block public routes or login/setup pages
  if (!isAdminApi && !isAdminPage && !isDashboardPage) {
    return NextResponse.next({
      request: { headers: requestHeaders },
    });
  }

  const session = await auth();
  const email = session?.user?.email?.trim().toLowerCase() || null;
  const authenticated = Boolean(email);
  const activeAdmin = Boolean(email && isAdmin(email));

  // Protect Athlete Dashboard: redirect unauthenticated visitors to sign in
  if (isDashboardPage) {
    if (!authenticated) {
      const signInUrl = new URL("/signin", request.url);
      signInUrl.searchParams.set("callbackUrl", pathname);
      const redirectResponse = NextResponse.redirect(signInUrl);
      redirectResponse.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
      redirectResponse.headers.set("Pragma", "no-cache");
      redirectResponse.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
      return redirectResponse;
    }
    const response = NextResponse.next({
      request: { headers: requestHeaders },
    });
    response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
    response.headers.set("Pragma", "no-cache");
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    return response;
  }

  // Protect Admin APIs: 401 when signed out, 403 when signed in as non-admin
  if (isAdminApi) {
    if (!authenticated) {
      return NextResponse.json(
        { success: false, error: "Authentication required." },
        { status: 401 }
      );
    }
    if (!activeAdmin) {
      return NextResponse.json(
        { success: false, error: "Forbidden." },
        { status: 403 }
      );
    }
    return NextResponse.next({
      request: { headers: requestHeaders },
    });
  }

  // Hide Admin pages from the public and non-admin athletes completely (return 404)
  if (isAdminPage) {
    if (!activeAdmin) {
      const notFoundUrl = new URL("/_not-found", request.url);
      return NextResponse.rewrite(notFoundUrl, { status: 404 });
    }
    const response = NextResponse.next({
      request: { headers: requestHeaders },
    });
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    response.headers.set("Cache-Control", "no-store");
    return response;
  }

  return NextResponse.next({
    request: { headers: requestHeaders },
  });
}

export const config = {
  matcher: [
    "/dashboard",
    "/dashboard/:path*",
    "/admin",
    "/admin/:path*",
    "/api/admin/:path*",
  ],
};

export default proxy;
