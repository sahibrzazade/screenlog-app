import "@testing-library/jest-dom/vitest";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { NotificationBell } from "@/components/notification-bell";

afterEach(cleanup);

describe("NotificationBell", () => {
  it.each([
    [0, "Notifications", ""],
    [1, "Notifications, 1 unread", "1"],
    [9, "Notifications, 9 unread", "9"],
    [10, "Notifications, 10 unread", "9+"],
  ])("with %i unread is named %j and shows %j", (unreadCount, name, badge) => {
    render(<NotificationBell unreadCount={unreadCount} />);
    const link = screen.getByRole("link", { name });
    expect(link).toHaveAttribute("href", "/notifications");
    expect(link.textContent).toBe(badge);
  });
});
