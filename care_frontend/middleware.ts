// middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const token = req.cookies.get("accessToken")?.value;
  if (!token && req.nextUrl.pathname.startsWith("/onboard")) {
    return NextResponse.redirect(new URL("/family-signin", req.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/onboard/:path*"],
};
