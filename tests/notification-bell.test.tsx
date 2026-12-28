import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { toast } from "sonner";
import { NotificationBell } from "@/components/notification-bell";
import { getUnreadCount } from "@/lib/unread-count";

const mocks = vi.hoisted(() => ({
  usePathname: vi.fn(),
  router: { push: vi.fn(), refresh: vi.fn() },
  notification: vi.fn(),
  removeChannel: vi.fn(),
  /** Handlers the bell registered, by event name, plus its subscribe callback. */
  handlers: {} as Record<string, (payload: unknown) => void>,
}));

vi.mock("next/navigation", () => ({
  usePathname: mocks.usePathname,
  useRouter: () => mocks.router,
}));
vi.mock("sonner", () => ({ toast: vi.fn() }));
vi.mock("@/lib/unread-count", () => ({ getUnreadCount: vi.fn() }));
vi.mock("@/lib/supabase/client", () => {
  const channel = {
    on: (_type: string, { event }: { event: string }, handler: (payload: unknown) => void) => {
      mocks.handlers[event] = handler;
      return channel;
    },
    subscribe: (callback: (status: unknown) => void) => {
      mocks.handlers.status = callback;
      return channel;
    },
  };
  const query = { select: () => query, eq: () => query, maybeSingle: mocks.notification };
  return {
    createClient: () => ({
      channel: () => channel,
      removeChannel: mocks.removeChannel,
      realtime: { setAuth: () => Promise.resolve() },
      from: () => query,
    }),
  };
});

afterEach(cleanup);

beforeEach(() => {
  vi.clearAllMocks();
  mocks.usePathname.mockReturnValue("/");
  mocks.notification.mockResolvedValue({ data: { kind: "follow", actor: { username: "bob" } } });
  vi.mocked(getUnreadCount).mockResolvedValue(0);
  for (const event of Object.keys(mocks.handlers)) delete mocks.handlers[event];
});

const renderBell = async (initialCount = 0) => {
  const view = render(<NotificationBell userId="u1" initialCount={initialCount} />);
  await waitFor(() => expect(mocks.handlers.status).toBeDefined());
  return view;
};
const emit = (event: string, payload: unknown = { new: { id: "n1" } }) =>
  act(async () => mocks.handlers[event](payload));

describe("NotificationBell", () => {
  it.each([
    [0, "Notifications", ""],
    [1, "Notifications, 1 unread", "1"],
    [9, "Notifications, 9 unread", "9"],
    [10, "Notifications, 10 unread", "9+"],
  ])("with %i unread is named %j and shows %j", async (count, name, badge) => {
    await renderBell(count);
    const link = screen.getByRole("link", { name });
    expect(link).toHaveAttribute("href", "/notifications");
    expect(link.textContent).toBe(badge);
  });

  it("shows the new count and a toast when a notification arrives", async () => {
    await renderBell();
    vi.mocked(getUnreadCount).mockResolvedValue(3);
    await emit("INSERT");

    expect(await screen.findByRole("link", { name: "Notifications, 3 unread" })).toBeInTheDocument();
    expect(toast).toHaveBeenCalledExactlyOnceWith("bob followed you", expect.anything());
  });

  it("shows no toast for a notification that was already taken back", async () => {
    await renderBell();
    mocks.notification.mockResolvedValue({ data: null });
    await emit("INSERT");
    expect(toast).not.toHaveBeenCalled();
  });

  it("refreshes the notifications page instead of showing a toast there", async () => {
    mocks.usePathname.mockReturnValue("/notifications");
    await renderBell();
    vi.mocked(getUnreadCount).mockResolvedValue(1);
    await emit("INSERT");

    await waitFor(() => expect(mocks.router.refresh).toHaveBeenCalled());
    expect(toast).not.toHaveBeenCalled();
  });

  it("follows reads made in another tab with one recount and no toast", async () => {
    await renderBell(2);
    await emit("UPDATE");
    await emit("UPDATE");
    expect(await screen.findByRole("link", { name: "Notifications" })).toBeInTheDocument();
    expect(getUnreadCount).toHaveBeenCalledOnce();
    expect(toast).not.toHaveBeenCalled();
  });

  it("catches up when it (re)connects, and keeps the count if that fails", async () => {
    await renderBell();
    vi.mocked(getUnreadCount).mockResolvedValue(4);
    await emit("status", "SUBSCRIBED");
    expect(screen.getByRole("link", { name: "Notifications, 4 unread" })).toBeInTheDocument();

    vi.mocked(getUnreadCount).mockResolvedValue(null);
    await emit("status", "SUBSCRIBED");
    expect(screen.getByRole("link", { name: "Notifications, 4 unread" })).toBeInTheDocument();
  });

  it("takes a new count from the server", async () => {
    const { rerender } = await renderBell(5);
    rerender(<NotificationBell userId="u1" initialCount={0} />);
    expect(screen.getByRole("link", { name: "Notifications" })).toBeInTheDocument();
  });

  it("leaves the channel when it unmounts", async () => {
    const { unmount } = await renderBell();
    unmount();
    expect(mocks.removeChannel).toHaveBeenCalledOnce();
  });
});
