import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { isEmailVerified } from "@/lib/supabase/amr";

const PUBLIC_PLATFORM = ["/platform/demo", "/platform/login", "/platform/forgot", "/platform/auth"];

/**
 * Runs before every /platform request:
 *  - the demo (/platform/demo) is open to everyone and never touches Supabase;
 *  - everything else refreshes the Supabase session and requires a fully signed-in user:
 *    password AND the emailed sign-in code (a password-only session counts as signed out).
 * Roles are checked again on the server in the platform layout.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (pathname.startsWith("/platform/demo")) return NextResponse.next();

  let response = NextResponse.next({ request });
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (toSet) => {
        toSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  // Validates the JWT (and refreshes it when needed). Do not put code between client creation and this call.
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims?.sub) && isEmailVerified(data?.claims?.amr);

  const isPublic = PUBLIC_PLATFORM.some((p) => pathname === p || pathname.startsWith(p + "/"));
  if (!signedIn && !isPublic) {
    const url = request.nextUrl.clone();
    url.pathname = "/platform/login";
    url.search = pathname === "/platform" ? "" : `?next=${encodeURIComponent(pathname + search)}`;
    return NextResponse.redirect(url);
  }
  if (signedIn && pathname === "/platform/login") {
    const url = request.nextUrl.clone();
    url.pathname = "/platform";
    url.search = "";
    return NextResponse.redirect(url);
  }
  return response;
}

export const config = {
  matcher: ["/platform", "/platform/:path*"],
};
