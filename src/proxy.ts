import type { NextRequest } from "next/server";
import { buildCsp } from "@/lib/security-headers";
import { updateSession } from "@/lib/supabase/proxy";

const CSP_HEADER = "Content-Security-Policy";

export const proxy = async (request: NextRequest) => {
  const csp = buildCsp({
    nonce: btoa(crypto.randomUUID()),
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL!,
    isDev: process.env.NODE_ENV === "development",
  });

  // Next reads the nonce from the request's policy while rendering; the
  // browser enforces the response's.
  request.headers.set(CSP_HEADER, csp);
  const response = await updateSession(request);
  response.headers.set(CSP_HEADER, csp);
  return response;
};

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
