type CspOptions = {
  /** Fresh random value per request; Next adds it to the scripts it renders. */
  nonce: string;
  supabaseUrl: string;
  isDev?: boolean;
};

/**
 * The Content Security Policy for one page response. Scripts run only with the
 * request's nonce, so markup injected into a page can't execute code. Other
 * origins are limited to the ones the app uses: TMDB and Google avatar images,
 * and Supabase (REST and Realtime) from the browser.
 */
export const buildCsp = ({ nonce, supabaseUrl, isDev = false }: CspOptions): string => {
  const supabase = new URL(supabaseUrl).origin;
  const supabaseRealtime = supabase.replace(/^http/, "ws");

  return [
    "default-src 'self'",
    // React's development build uses eval for its error stacks.
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    // React style props and sonner's injected stylesheet can't carry a nonce.
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://image.tmdb.org https://lh3.googleusercontent.com",
    "font-src 'self'",
    `connect-src 'self' ${supabase} ${supabaseRealtime}`,
    "object-src 'none'",
    "base-uri 'self'",
    // Browsers also check a form's redirects, and "Continue with Google"
    // submitted before the page hydrates redirects through these two.
    `form-action 'self' ${supabase} https://accounts.google.com`,
    "frame-ancestors 'none'",
  ].join("; ");
};

/** Headers that are the same for every response (set in next.config.ts). */
export const STATIC_SECURITY_HEADERS = [
  // For browsers without support for the CSP's frame-ancestors.
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];
