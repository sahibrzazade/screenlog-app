import { describe, expect, it, vi } from "vitest";
import { redirect } from "next/navigation";
import { catchLostConnection, CONNECTION_ERROR } from "@/lib/catch-lost-connection";

type State = { liked: boolean; error?: string };

const wrap = (action: (state: State, formData: FormData) => Promise<State>) =>
  catchLostConnection(action, (state) => ({ ...state, error: CONNECTION_ERROR }));

describe("catchLostConnection", () => {
  it("passes the arguments and the result through", async () => {
    const action = vi.fn().mockResolvedValue({ liked: true });
    const formData = new FormData();

    await expect(wrap(action)({ liked: false }, formData)).resolves.toEqual({ liked: true });
    expect(action).toHaveBeenCalledWith({ liked: false }, formData);
  });

  it("turns a lost connection into an error state", async () => {
    const action = vi.fn().mockRejectedValue(new TypeError("Failed to fetch"));

    await expect(wrap(action)({ liked: true }, new FormData())).resolves.toEqual({
      liked: true,
      error: CONNECTION_ERROR,
    });
  });

  it("lets redirects through", async () => {
    const action = async (): Promise<State> => redirect("/login");

    await expect(wrap(action)({ liked: false }, new FormData())).rejects.toThrow("NEXT_REDIRECT");
  });
});
