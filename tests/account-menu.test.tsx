import "@testing-library/jest-dom/vitest";
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AccountMenu } from "@/components/account-menu";

vi.mock("@/app/(auth)/actions", () => ({ logout: vi.fn() }));

afterEach(cleanup);

const renderMenu = () => {
  render(
    <>
      <AccountMenu username="alice" avatarUrl={null} />
      <button type="button">Outside</button>
    </>,
  );
  return screen.getByRole("button", { name: "Account menu" });
};

const expectClosed = (trigger: HTMLElement) => {
  expect(trigger).toHaveAttribute("aria-expanded", "false");
  expect(screen.queryByRole("button", { name: "Log out" })).not.toBeInTheDocument();
};

describe("AccountMenu", () => {
  it("opens to the username, settings and log out", () => {
    const trigger = renderMenu();
    expectClosed(trigger);

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("alice")).toBeVisible();
    expect(screen.getByRole("link", { name: "Settings" })).toHaveAttribute("href", "/settings");
    expect(screen.getByRole("button", { name: "Log out" })).toBeInTheDocument();
  });

  it("closes from the avatar button", () => {
    const trigger = renderMenu();
    fireEvent.click(trigger);
    fireEvent.click(trigger);
    expectClosed(trigger);
  });

  it("closes on Escape and returns focus to the avatar button", () => {
    const trigger = renderMenu();
    fireEvent.click(trigger);
    act(() => screen.getByRole("link", { name: "Settings" }).focus());
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expectClosed(trigger);
    expect(trigger).toHaveFocus();
  });

  it("closes on a click outside, but not inside", () => {
    const trigger = renderMenu();
    fireEvent.click(trigger);
    fireEvent.pointerDown(screen.getByText("alice"));
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    fireEvent.pointerDown(document.body);
    expectClosed(trigger);
  });

  it("closes when focus moves past it", () => {
    const trigger = renderMenu();
    fireEvent.click(trigger);
    act(() => screen.getByRole("button", { name: "Log out" }).focus());
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    act(() => screen.getByRole("button", { name: "Outside" }).focus());
    expectClosed(trigger);
  });
});
