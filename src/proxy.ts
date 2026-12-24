import { NextResponse, type NextRequest } from "next/server";

/**
 * The team platform is hidden until real Supabase logins are connected.
 * Set NEXT_PUBLIC_PLATFORM_ENABLED=on (e.g. in .env.local) to open it.
 */
export function proxy(request: NextRequest) {
  if (process.env.NEXT_PUBLIC_PLATFORM_ENABLED === "on") return NextResponse.next();
  return NextResponse.redirect(new URL("/team", request.url));
}

export const config = {
  matcher: ["/platform", "/platform/:path*"],
};
