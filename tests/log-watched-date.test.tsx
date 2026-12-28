import "@testing-library/jest-dom/vitest";
import { describe, it, expect, vi, afterEach, beforeAll } from "vitest";
import { render, screen, fireEvent, cleanup, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { LogMovieForm } from "@/components/log-movie-form";
import { todayIso } from "@/lib/date";
import type { OwnWatch } from "@/lib/logs/queries";

vi.mock("@/app/movie/[id]/actions", () => ({
  logMovie: vi.fn(async () => undefined),
  deleteMovieLog: vi.fn(async () => undefined),
  setMovieRating: vi.fn(async (state: unknown) => state),
  clearMovieLogField: vi.fn(async () => undefined),
  toggleMovieWatched: vi.fn(),
}));

vi.mock("@/app/tv/[id]/actions", () => ({ toggleShowWatched: vi.fn(), toggleSeasonWatched: vi.fn() }));

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

beforeAll(() => {
  // jsdom doesn't implement the modal dialog methods.
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute("open");
  };
});

afterEach(cleanup);

const watch = (watchedDate: string | null): OwnWatch => ({
  id: "0b6f2c1e-6a1d-4c2b-9d6e-2f4a8b1c3d5e",
  rating: 4,
  review: null,
  watchedDate,
  rewatch: false,
});

const renderMovie = (watches: OwnWatch[]) =>
  render(<LogMovieForm tmdbMovieId={438631} title="Dune" posterUrl={null} watches={watches} />);

const modal = () => screen.getByRole("dialog");
const addToDiary = () => within(modal()).getByLabelText("Add to diary");
const dateInput = () => within(modal()).getByLabelText("Watched date") as HTMLInputElement;

describe("Add to diary", () => {
  it("leaves today out of the server HTML and fills it in after hydration", () => {
    const form = <LogMovieForm tmdbMovieId={438631} title="Dune" posterUrl={null} watches={[]} />;
    const container = document.createElement("div");
    document.body.append(container);
    container.innerHTML = renderToString(form);

    const serverInput = container.querySelector<HTMLInputElement>("#watchedDate");
    expect(serverInput?.value).toBe("");
    expect(serverInput?.max).toBe("");

    render(form, { container, hydrate: true });

    const input = container.querySelector<HTMLInputElement>("#watchedDate");
    expect(input?.value).toBe(todayIso());
    expect(input?.max).toBe(todayIso());
  });

  it("starts ticked with today's date on a first log", () => {
    renderMovie([]);
    fireEvent.click(screen.getByRole("button", { name: "Rate & review" }));

    expect(addToDiary()).toBeChecked();
    expect(dateInput()).toBeEnabled();
    expect(dateInput().value).toBe(todayIso());
  });

  it("starts ticked with today's date on Log again", () => {
    renderMovie([watch("2023-04-01")]);
    fireEvent.click(screen.getByRole("button", { name: "Log again" }));

    expect(addToDiary()).toBeChecked();
    expect(dateInput().value).toBe(todayIso());
  });

  it("keeps a dated log's date", () => {
    renderMovie([watch("2023-04-01")]);
    fireEvent.click(screen.getByRole("button", { name: "Edit review" }));

    expect(addToDiary()).toBeChecked();
    expect(dateInput().value).toBe("2023-04-01");
  });

  it("starts unticked, date disabled, on a log saved without a date", () => {
    renderMovie([watch(null)]);
    fireEvent.click(screen.getByRole("button", { name: "Edit review" }));

    expect(addToDiary()).not.toBeChecked();
    expect(dateInput()).toBeDisabled();
  });

  it("disables the date when unticked and enables it again when ticked", () => {
    renderMovie([]);
    fireEvent.click(screen.getByRole("button", { name: "Rate & review" }));

    fireEvent.click(addToDiary());
    expect(dateInput()).toBeDisabled();

    fireEvent.click(addToDiary());
    expect(dateInput()).toBeEnabled();
  });
});
