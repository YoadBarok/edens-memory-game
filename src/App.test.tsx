// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import { finishGame, startGame } from "./api/games";
import { fetchImages } from "./api/images";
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
  createScore: vi.fn(async () => ({ id: 2 })),
}));

vi.mock("./api/games", () => ({
  startGame: vi.fn(async () => "game-1"),
  finishGame: vi.fn(async () => ({
    score: 1234,
    seconds: 75,
    attempts: 9,
    rank: 3,
  })),
}));

// Deterministic layout: card i matches card i + 8.
vi.mock("./game/deck", () => ({
  createDeck: () => [...PAIRS, ...PAIRS],
}));

/** What axios throws for an HTTP error response. */
const httpError = (status: number, message: string) =>
  Object.assign(new Error(`Request failed with status code ${status}`), {
    isAxiosError: true,
    response: { status, data: { message } },
  });

const cards = () =>
  within(screen.getByRole("group", { name: "Game board" })).getAllByRole(
    "button",
  );
const labelOf = (index: number) => cards()[index].getAttribute("aria-label");
const tileValue = (label: string) =>
  screen.getByText(label).nextElementSibling?.textContent;

/** Starts a standard 4x4 game and plays it to the end with one mismatch. */
const playStandardGame = async () => {
  render(<App />);
  fireEvent.click(await screen.findByRole("button", { name: /Standard/ }));
  fireEvent.click(screen.getByRole("button", { name: /4x4/ }));
  await screen.findByRole("group", { name: "Game board" });

  fireEvent.click(cards()[0]);
  fireEvent.click(cards()[1]);
  await waitFor(() => expect(labelOf(1)).toBe("Hidden card"));

  for (let i = 0; i < PAIRS.length; i++) {
    fireEvent.click(cards()[i]);
    fireEvent.click(cards()[i + 8]);
  }
};

const saveName = (name: string) => {
  fireEvent.change(screen.getByPlaceholderText("Your name"), {
    target: { value: name },
  });
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
};

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("App", () => {
  it("plays a standard 4x4 game through to saving a high score", async () => {
    render(<App />);

    expect(await screen.findByText("Eden")).toBeTruthy();
    expect(screen.getByText("🥇")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Standard/ }));
    fireEvent.click(screen.getByRole("button", { name: /4x4/ }));

    await screen.findByRole("group", { name: "Game board" });
    expect(cards()).toHaveLength(16);
    expect(startGame).not.toHaveBeenCalled();

    // Clicking the same card twice must not match it with itself.
    fireEvent.click(cards()[0]);
    fireEvent.click(cards()[0]);
    expect(labelOf(0)).toBe("a");
    expect(screen.getByText("0 Attempts")).toBeTruthy();
    // The first flip registers the game with the server.
    expect(startGame).toHaveBeenCalledWith(4);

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
    expect(finishGame).toHaveBeenCalledWith("game-1", 9);
    // The official time and score come from the server.
    expect(tileValue("⏱️ Time")).toBe("1:15");
    expect(tileValue("🏆 Score")).toBe("1234");
    expect(tileValue("🎯 Attempts")).toBe("9");
    expect(screen.getByRole("img", { name: "3 out of 3 stars" })).toBeTruthy();
    expect(screen.getByText("Well done!")).toBeTruthy();

    saveName("  Eden  ");

    expect(await screen.findByText(/Score saved!/)).toBeTruthy();
    expect(createScore).toHaveBeenCalledWith({
      gameId: "game-1",
      name: "Eden",
    });
  });

  it("shows the server's message for a rejected name and lets you retry", async () => {
    vi.mocked(createScore).mockRejectedValueOnce(
      httpError(400, "Please choose a friendlier name 🙂"),
    );
    await playStandardGame();
    await screen.findByText("You ranked 3rd in 4x4!", undefined, {
      timeout: 5000,
    });

    saveName("rude");
    expect(
      await screen.findByText(/Please choose a friendlier name 🙂/),
    ).toBeTruthy();

    saveName("Eden");
    expect(await screen.findByText(/Score saved!/)).toBeTruthy();
  });

  it("offers no save when the server rejects the result", async () => {
    vi.mocked(finishGame).mockRejectedValueOnce(
      httpError(400, "That was impossibly fast"),
    );
    await playStandardGame();

    expect(
      await screen.findByText(
        "Couldn't check your rank: That was impossibly fast",
        undefined,
        { timeout: 5000 },
      ),
    ).toBeTruthy();
    expect(screen.getByText("You did it!")).toBeTruthy();
    expect(screen.queryByPlaceholderText("Your name")).toBeNull();
  });

  it("plays a two-player game with turns and a winner", async () => {
    render(<App />);
    fireEvent.click(await screen.findByRole("button", { name: /Two players/ }));
    fireEvent.click(screen.getByRole("button", { name: /4x4/ }));
    await screen.findByRole("group", { name: "Game board" });

    const player = (name: string) =>
      screen.getByText(name).parentElement as HTMLElement;
    expect(player("Player 1").getAttribute("aria-current")).toBe("true");

    // Player 1 finds a pair and keeps the turn.
    fireEvent.click(cards()[0]);
    fireEvent.click(cards()[8]);
    expect(within(player("Player 1")).getByText("1 pair")).toBeTruthy();
    expect(player("Player 1").getAttribute("aria-current")).toBe("true");

    // Player 1 misses: the turn passes to Player 2.
    fireEvent.click(cards()[1]);
    fireEvent.click(cards()[2]);
    await waitFor(() =>
      expect(player("Player 2").getAttribute("aria-current")).toBe("true"),
    );

    // Player 2 finds the remaining 7 pairs.
    for (let i = 1; i < PAIRS.length; i++) {
      fireEvent.click(cards()[i]);
      fireEvent.click(cards()[i + 8]);
    }

    expect(
      await screen.findByText("Player 2 wins!", undefined, { timeout: 5000 }),
    ).toBeTruthy();
    expect(startGame).not.toHaveBeenCalled();

    // "Play again" deals a fresh two-player board.
    fireEvent.click(screen.getByRole("button", { name: "Play again" }));
    await screen.findByRole("group", { name: "Game board" });
    expect(
      cards().every((c) => c.getAttribute("aria-label") === "Hidden card"),
    ).toBe(true);
    expect(within(player("Player 1")).getByText("0 pairs")).toBeTruthy();
  });

  it("still deals cards when the image server can't be reached", async () => {
    vi.mocked(fetchImages).mockRejectedValueOnce(new Error("Network Error"));
    render(<App />);
    fireEvent.click(await screen.findByRole("button", { name: /Eden's mode/ }));
    fireEvent.click(screen.getByRole("button", { name: /4x4/ }));
    await screen.findByRole("group", { name: "Game board" });
    expect(cards()).toHaveLength(16);
  });

  it("offers an install button when the browser allows installing", async () => {
    render(<App />);
    await screen.findByRole("button", { name: /Standard/ });
    expect(
      screen.queryByRole("button", { name: /Install the app/ }),
    ).toBeNull();

    const prompt = vi.fn(async () => {});
    const installEvent = Object.assign(new Event("beforeinstallprompt"), {
      prompt,
      userChoice: Promise.resolve({ outcome: "accepted" }),
    });
    act(() => {
      window.dispatchEvent(installEvent);
    });

    fireEvent.click(
      await screen.findByRole("button", { name: /Install the app/ }),
    );
    expect(prompt).toHaveBeenCalled();
    await waitFor(() =>
      expect(
        screen.queryByRole("button", { name: /Install the app/ }),
      ).toBeNull(),
    );
  });

  it("lets Eden's mode toggle cards without counters or a server game", async () => {
    render(<App />);

    fireEvent.click(await screen.findByRole("button", { name: /Eden's mode/ }));
    fireEvent.click(screen.getByRole("button", { name: /6x6/ }));
    await screen.findByRole("group", { name: "Game board" });

    fireEvent.click(cards()[0]);
    expect(labelOf(0)).toBe("a");
    fireEvent.click(cards()[0]);
    expect(labelOf(0)).toBe("Hidden card");
    expect(screen.queryByText(/Attempt/)).toBeNull();
    expect(startGame).not.toHaveBeenCalled();
  });
});
