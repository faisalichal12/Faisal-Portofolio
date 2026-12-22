import { NextResponse, type NextRequest } from "next/server";

// Edge middleware: cheap gate for /admin pages. Session cookie is
// verified cryptographically in the API layer; this only prevents
// rendering the dashboard shell for anonymous visitors.
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/admin")) {
    const isLogin = pathname === "/admin/login";
    const hasSession = req.cookies.has("pp_session");
    if (!hasSession && !isLogin) {
      const url = req.nextUrl.clone();
      url.pathname = "/admin/login";
      return NextResponse.redirect(url);
    }
    if (hasSession && isLogin) {
      const url = req.nextUrl.clone();
      url.pathname = "/admin";
      return NextResponse.redirect(url);
    }
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
