import "@testing-library/jest-dom/vitest";
import { afterEach, describe, expect, it } from "vitest";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { toast } from "sonner";
import { Toaster } from "@/components/toaster";

afterEach(() => {
  act(() => void toast.dismiss());
  cleanup();
});

const Page = ({ dialogs }: { dialogs: string[] }) => (
  <>
    {/* Fixed DOM order, so opening "first" last shows that opening order wins. */}
    {["first", "second"].map((name) =>
      dialogs.includes(name) ? <dialog key={name} open aria-label={name} /> : null,
    )}
    <Toaster />
  </>
);

describe("Toaster", () => {
  it("moves the visible toasts into the dialog opened last, and back", async () => {
    const { rerender } = render(<Page dialogs={[]} />);
    act(() => void toast.success("Rating saved"));
    const shown = await screen.findByText("Rating saved");
    expect(shown.closest("dialog")).toBeNull();

    rerender(<Page dialogs={["second"]} />);
    await waitFor(() => expect(screen.getByRole("dialog", { name: "second" })).toContainElement(shown));

    rerender(<Page dialogs={["first", "second"]} />);
    await waitFor(() => expect(screen.getByRole("dialog", { name: "first" })).toContainElement(shown));

    rerender(<Page dialogs={["second"]} />);
    await waitFor(() => expect(screen.getByRole("dialog", { name: "second" })).toContainElement(shown));

    // Unmounted while open: the toasts must survive it.
    rerender(<Page dialogs={[]} />);
    await waitFor(() => expect(shown).toBeInTheDocument());
    expect(shown.closest("dialog")).toBeNull();
  });
});
