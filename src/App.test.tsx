// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import { createScore } from "./api/scores";

const PAIRS = ["a", "b", "c", "d", "e", "f", "g", "h"];

vi.mock("./api/images", () => ({
  fetchImages: vi.fn(async () => PAIRS),
}));

vi.mock("./api/scores", () => ({
  getTopTenScores: vi.fn(async () => ({
    four: [{ id: 1, name: "Eden", value: 900, boardSize: 4, rank: 1 }],
    six: [],
  })),
  getRank: vi.fn(async () => 3),
  createScore: vi.fn(async () => ({ id: 2 })),
}));

// Deterministic layout: card i matches card i + 8.
vi.mock("./game/deck", () => ({
  createDeck: () => [...PAIRS, ...PAIRS],
}));

const cards = () =>
  within(screen.getByRole("group", { name: "Game board" })).getAllByRole(
    "button",
  );
const labelOf = (index: number) => cards()[index].getAttribute("aria-label");

afterEach(cleanup);

describe("App", () => {
  it("plays a standard 4x4 game through to saving a high score", async () => {
    render(<App />);

    expect(await screen.findByText("Eden")).toBeTruthy();
    expect(screen.getByText("🥇")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Standard/ }));
    fireEvent.click(screen.getByRole("button", { name: /4x4/ }));

    await screen.findByRole("group", { name: "Game board" });
    expect(cards()).toHaveLength(16);

    // Clicking the same card twice must not match it with itself.
    fireEvent.click(cards()[0]);
    fireEvent.click(cards()[0]);
    expect(labelOf(0)).toBe("a");
    expect(screen.getByText("0 Attempts")).toBeTruthy();

    // A mismatch counts an attempt and flips both cards back.
    fireEvent.click(cards()[1]);
    expect(screen.getByText("1 Attempt")).toBeTruthy();
    await waitFor(() => expect(labelOf(1)).toBe("Hidden card"));
    expect(labelOf(0)).toBe("Hidden card");

    for (let i = 0; i < PAIRS.length; i++) {
      fireEvent.click(cards()[i]);
      fireEvent.click(cards()[i + 8]);
    }

    expect(
      await screen.findByText("You ranked 3rd in 4x4!", undefined, {
        timeout: 5000,
      }),
    ).toBeTruthy();
    expect(
      screen.getByText("🎯 Attempts").nextElementSibling?.textContent,
    ).toBe("9");
    expect(screen.getByRole("img", { name: "3 out of 3 stars" })).toBeTruthy();
    expect(screen.getByText("Well done!")).toBeTruthy();

    fireEvent.change(screen.getByPlaceholderText("Your name"), {
      target: { value: "  Eden  " },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByText(/Score saved!/)).toBeTruthy();
    expect(createScore).toHaveBeenCalledWith(
      expect.objectContaining({ name: "Eden", boardSize: 4 }),
    );
  });

  it("lets Eden's mode toggle cards without counters", async () => {
    render(<App />);

    fireEvent.click(await screen.findByRole("button", { name: /Eden's mode/ }));
    fireEvent.click(screen.getByRole("button", { name: /6x6/ }));
    await screen.findByRole("group", { name: "Game board" });

    fireEvent.click(cards()[0]);
    expect(labelOf(0)).toBe("a");
    fireEvent.click(cards()[0]);
    expect(labelOf(0)).toBe("Hidden card");
    expect(screen.queryByText(/Attempt/)).toBeNull();
  });
});
