import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MobileTabBar } from "@/components/mobile-tab-bar";

const { usePathname } = vi.hoisted(() => ({ usePathname: vi.fn() }));
vi.mock("next/navigation", () => ({ usePathname }));

const renderAt = (pathname: string) => {
  usePathname.mockReturnValue(pathname);
  render(<MobileTabBar username="alice" />);
};

/** Label and aria-current of every highlighted tab. */
const activeTabs = () =>
  screen
    .getAllByRole("link")
    .filter((link) => link.hasAttribute("aria-current"))
    .map((link) => [link.textContent, link.getAttribute("aria-current")]);

describe("MobileTabBar", () => {
  afterEach(cleanup);

  it("links to the five main destinations", () => {
    renderAt("/");
    expect(
      screen.getAllByRole("link").map((link) => [link.textContent, link.getAttribute("href")]),
    ).toEqual([
      ["Search", "/search"],
      ["Discover", "/discover"],
      ["Watchlist", "/user/alice/watchlist"],
      ["Diary", "/diary"],
      ["Profile", "/user/alice"],
    ]);
  });

  it.each([
    ["/search", "Search", "page"],
    ["/discover", "Discover", "page"],
    ["/user/alice/watchlist", "Watchlist", "page"],
    ["/diary", "Diary", "page"],
    ["/user/alice", "Profile", "page"],
    ["/user/alice/stats", "Profile", "true"],
    ["/settings", "Profile", "true"],
  ])("on %s marks only %s as current", (pathname, label, current) => {
    renderAt(pathname);
    expect(activeTabs()).toEqual([[label, current]]);
  });

  it.each(["/", "/movie/603", "/user/bob", "/user/bob/watchlist", "/user/alice2"])(
    "marks no tab on %s",
    (pathname) => {
      renderAt(pathname);
      expect(activeTabs()).toEqual([]);
    },
  );
});
