import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/auth/callback/route";

const exchangeCodeForSession = vi.fn();
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({ auth: { exchangeCodeForSession } }),
}));

const location = async (query: string) =>
  (await GET(new Request(`http://localhost:3000/auth/callback${query}`))).headers.get("location");

describe("/auth/callback", () => {
  beforeEach(() => exchangeCodeForSession.mockReset());

  it("goes home after a successful login", async () => {
    exchangeCodeForSession.mockResolvedValue({ error: null });
    expect(await location("?code=abc")).toBe("http://localhost:3000/");
  });

  it("tells the login page when the login was cancelled or failed", async () => {
    expect(await location("?error=access_denied")).toBe("http://localhost:3000/login?error=google");

    exchangeCodeForSession.mockResolvedValue({ error: new Error("expired") });
    expect(await location("?code=abc")).toBe("http://localhost:3000/login?error=google");
  });
});
