import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PUBLIC_ROUTE_EXACT = [
  "/",
  "/login",
  "/signup",
  "/signup/check-email",
  "/auth/callback",
  "/search",
  "/discover",
];
const PUBLIC_ROUTE_PREFIXES = ["/movie/", "/tv/", "/actor/", "/user/"];
const CHOOSE_USERNAME_ROUTE = "/choose-username";

/**
 * The guest landing page's own route. Guests see it at `/` through a rewrite,
 * which keeps its client code (GSAP, the sections) out of the signed-in home
 * page's bundle: Next bundles every client component a page imports, rendered
 * or not. It is never visited directly.
 */
export const LANDING_ROUTE = "/welcome";

export const isPublicRoute = (pathname: string): boolean =>
  PUBLIC_ROUTE_EXACT.includes(pathname) ||
  PUBLIC_ROUTE_PREFIXES.some((prefix) => pathname.startsWith(prefix));

/**
 * How `/` and the landing route are served: guests get the landing page at
 * `/`, and the landing route itself always sends visitors back to `/`, so
 * the page has a single address.
 */
export const landingRouting = (
  pathname: string,
  signedIn: boolean,
): "rewrite" | "redirect" | null => {
  if (pathname === LANDING_ROUTE) return "redirect";
  if (pathname === "/" && !signedIn) return "rewrite";
  return null;
};

export const updateSession = async (request: NextRequest) => {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet) => {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;

  const landing = landingRouting(pathname, Boolean(user));
  if (landing === "redirect") {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }
  if (landing === "rewrite") {
    const url = request.nextUrl.clone();
    url.pathname = LANDING_ROUTE;
    const rewrite = NextResponse.rewrite(url, { request });
    // Keep any session cookies Supabase refreshed above.
    supabaseResponse.cookies
      .getAll()
      .forEach((cookie) => rewrite.cookies.set(cookie));
    return rewrite;
  }

  if (!user && !isPublicRoute(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  if (user && pathname !== CHOOSE_USERNAME_ROUTE) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("username")
      .eq("id", user.id)
      .single();

    if (!profile?.username) {
      const url = request.nextUrl.clone();
      url.pathname = CHOOSE_USERNAME_ROUTE;
      return NextResponse.redirect(url);
    }
  }

  return supabaseResponse;
};
