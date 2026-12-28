import { describe, expect, it } from "vitest";
import { buildCsp } from "@/lib/security-headers";

const directive = (csp: string, name: string) =>
  csp.split("; ").find((part) => part.startsWith(`${name} `));

describe("buildCsp", () => {
  const options = { nonce: "abc123", supabaseUrl: "https://project.supabase.co" };

  it("only allows scripts carrying the request's nonce", () => {
    const scripts = directive(buildCsp(options), "script-src");
    expect(scripts).toBe("script-src 'self' 'nonce-abc123' 'strict-dynamic'");
  });

  it("allows eval in development only", () => {
    expect(buildCsp(options)).not.toContain("unsafe-eval");
    expect(buildCsp({ ...options, isDev: true })).toContain("'unsafe-eval'");
  });

  it("lets the browser reach Supabase over https and wss", () => {
    expect(directive(buildCsp(options), "connect-src")).toBe(
      "connect-src 'self' https://project.supabase.co wss://project.supabase.co",
    );
  });

  it("uses ws for a local http Supabase", () => {
    const csp = buildCsp({ ...options, supabaseUrl: "http://127.0.0.1:54321" });
    expect(directive(csp, "connect-src")).toContain("ws://127.0.0.1:54321");
  });

  it("forbids framing the site", () => {
    expect(directive(buildCsp(options), "frame-ancestors")).toBe("frame-ancestors 'none'");
  });
});
