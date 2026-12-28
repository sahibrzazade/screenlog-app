import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { NotificationList } from "@/components/notification-list";
import { loadMoreNotifications, markNotificationsRead } from "@/app/notifications/actions";
import {
  toNotificationItem,
  type NotificationItem,
  type NotificationRow,
} from "@/lib/notifications";

vi.mock("@/app/notifications/actions", () => ({
  loadMoreNotifications: vi.fn(),
  markNotificationsRead: vi.fn(),
}));

afterEach(cleanup);

const CREATED_AT = "2026-12-28T11:00:00.123456+00:00";

const row = (overrides: Partial<NotificationRow> = {}): NotificationRow => ({
  id: "n1",
  created_at: CREATED_AT,
  read_at: null,
  actor: { username: "bob", avatar_url: null },
  review_likes: null,
  ...overrides,
});

const titles = new Map([
  ["movie:603", { id: 603, mediaType: "movie" as const, title: "The Matrix", year: "1999", posterPath: "/m.jpg" }],
  ["tv:1396", { id: 1396, mediaType: "tv" as const, title: "Breaking Bad", year: "2008", posterPath: null }],
  ["tv:1", null],
]);

const like = (logs: Partial<NonNullable<NotificationRow["review_likes"]>>) =>
  row({ review_likes: { movie_logs: null, show_logs: null, season_logs: null, ...logs } });

describe("toNotificationItem", () => {
  it("turns a row without a like into a follow", () => {
    expect(toNotificationItem(row({ read_at: CREATED_AT }), titles)).toEqual({
      id: "n1",
      kind: "follow",
      createdAt: CREATED_AT,
      read: true,
      actor: { username: "bob", avatarUrl: null },
    });
  });

  it.each([
    ["movie", { movie_logs: { review: "Whoa.", tmdb_movie_id: 603 } }, "The Matrix", "/movie/603"],
    ["show", { show_logs: { review: "Yo.", tmdb_show_id: 1396 } }, "Breaking Bad", "/tv/1396"],
    [
      "season",
      { season_logs: { review: "Yo.", tmdb_show_id: 1396, season_number: 2 } },
      "Breaking Bad — Season 2",
      "/tv/1396/season/2",
    ],
  ])("links a liked %s review to its page", (_kind, logs, title, href) => {
    expect(toNotificationItem(like(logs), titles)).toMatchObject({ kind: "review_like", title, href });
  });

  it("keeps a like whose title can't be resolved and whose text was cleared", () => {
    expect(
      toNotificationItem(like({ show_logs: { review: "  ", tmdb_show_id: 1 } }), titles),
    ).toMatchObject({ kind: "review_like", title: null, review: null, href: "/tv/1" });
  });
});

const follow: NotificationItem = {
  id: "n1",
  kind: "follow",
  createdAt: CREATED_AT,
  read: false,
  actor: { username: "bob", avatarUrl: null },
};
const reviewLike: NotificationItem = {
  id: "n2",
  kind: "review_like",
  createdAt: "2026-12-27T11:00:00+00:00",
  read: true,
  actor: { username: "carol", avatarUrl: null },
  title: "The Matrix",
  posterPath: null,
  href: "/movie/603",
  review: "Whoa.",
};

describe("NotificationList", () => {
  beforeEach(() => {
    vi.mocked(loadMoreNotifications).mockReset();
    vi.mocked(markNotificationsRead).mockReset().mockResolvedValue(undefined);
  });

  it("renders both kinds with their links and flags unread ones", () => {
    render(<NotificationList initialItems={[follow, reviewLike]} initialCursor={null} />);
    const [first, second] = screen.getAllByRole("listitem");

    expect(first).toHaveTextContent("New: bob followed you");
    expect(screen.getByRole("link", { name: "bob" })).toHaveAttribute("href", "/user/bob");

    expect(second).toHaveTextContent("carol liked your review of The Matrix");
    expect(second).toHaveTextContent("Whoa.");
    expect(second).not.toHaveTextContent("New:");
    expect(screen.getByRole("link", { name: "The Matrix" })).toHaveAttribute("href", "/movie/603");
  });

  it("falls back when the actor or the title is missing", () => {
    render(
      <NotificationList
        initialItems={[{ ...reviewLike, actor: { username: null, avatarUrl: null }, title: null }]}
        initialCursor={null}
      />,
    );
    expect(screen.getByRole("listitem")).toHaveTextContent("Someone liked your review of a title");
  });

  it("marks everything up to the newest item as read, keeping the highlight", () => {
    render(<NotificationList initialItems={[follow, reviewLike]} initialCursor={null} />);
    expect(markNotificationsRead).toHaveBeenCalledExactlyOnceWith(CREATED_AT);
    expect(screen.getAllByRole("listitem")[0]).toHaveTextContent("New:");
  });

  it("doesn't mark anything when all is read", () => {
    render(<NotificationList initialItems={[reviewLike]} initialCursor={null} />);
    expect(markNotificationsRead).not.toHaveBeenCalled();
  });

  it("explains the empty state", () => {
    render(<NotificationList initialItems={[]} initialCursor={null} />);
    expect(screen.getByText(/when someone follows you/)).toBeInTheDocument();
  });

  it("appends the next page and reports a failed one", async () => {
    const cursor = { createdAt: CREATED_AT, id: "n1" };
    vi.mocked(loadMoreNotifications)
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce({ items: [reviewLike], nextCursor: null });
    render(<NotificationList initialItems={[follow]} initialCursor={cursor} />);

    fireEvent.click(screen.getByRole("button", { name: "Show more" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't load more");

    fireEvent.click(await screen.findByRole("button", { name: "Show more" }));
    expect(await screen.findByText(/liked your review of/)).toBeInTheDocument();
    expect(loadMoreNotifications).toHaveBeenLastCalledWith(cursor);
    expect(screen.queryByRole("button", { name: "Show more" })).not.toBeInTheDocument();
  });
});
