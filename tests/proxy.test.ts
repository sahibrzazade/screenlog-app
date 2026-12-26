import { describe, it, expect } from "vitest";
import {
  isPublicRoute,
  landingRouting,
  LANDING_ROUTE,
} from "@/lib/supabase/proxy";

describe("landingRouting", () => {
  it("serves guests the landing page at /", () => {
    expect(landingRouting("/", false)).toBe("rewrite");
  });

  it("leaves / to the personal home page for signed-in users", () => {
    expect(landingRouting("/", true)).toBeNull();
  });

  it("sends anyone who opens the landing route directly back to /", () => {
    expect(landingRouting(LANDING_ROUTE, false)).toBe("redirect");
    expect(landingRouting(LANDING_ROUTE, true)).toBe("redirect");
  });

  it("leaves every other route alone", () => {
    expect(landingRouting("/discover", false)).toBeNull();
    expect(landingRouting("/diary", true)).toBeNull();
    expect(landingRouting(`${LANDING_ROUTE}-page`, false)).toBeNull();
  });
});

describe("isPublicRoute", () => {
  it("treats the search page as public", () => {
    expect(isPublicRoute("/search")).toBe(true);
  });

  it("treats the discover page as public", () => {
    expect(isPublicRoute("/discover")).toBe(true);
  });

  it("treats dynamic movie detail routes as public", () => {
    expect(isPublicRoute("/movie/550")).toBe(true);
  });

  it("treats dynamic tv detail routes as public", () => {
    expect(isPublicRoute("/tv/1399")).toBe(true);
  });

  it("treats actor pages as public", () => {
    expect(isPublicRoute("/actor/287")).toBe(true);
    expect(isPublicRoute("/actors-editor")).toBe(false);
  });

  it("treats public profile routes as public", () => {
    expect(isPublicRoute("/user/example")).toBe(true);
    expect(isPublicRoute("/user/example/films")).toBe(true);
    expect(isPublicRoute("/user/example/shows")).toBe(true);
  });

  it("keeps the watchlist route protected", () => {
    expect(isPublicRoute("/watchlist")).toBe(false);
  });

  it("keeps the diary route protected", () => {
    expect(isPublicRoute("/diary")).toBe(false);
  });

  it("keeps the settings route protected", () => {
    expect(isPublicRoute("/settings")).toBe(false);
  });

  it("keeps the choose-username route protected", () => {
    expect(isPublicRoute("/choose-username")).toBe(false);
  });

  it("keeps the profile route protected", () => {
    expect(isPublicRoute("/profile")).toBe(false);
  });

  it("does not treat unrelated routes with a similar prefix as public", () => {
    expect(isPublicRoute("/movies-editor")).toBe(false);
  });
});
