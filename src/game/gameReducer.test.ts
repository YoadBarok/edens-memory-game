import { describe, expect, it } from "vitest";
import { GAME_MODES, type GameMode } from "../constants/gameModes";
import {
  gameReducer,
  initialState,
  type GameAction,
  type GameState,
} from "./gameReducer";

// Ids 0..3: A B A B
const DECK = ["A", "B", "A", "B"];

const playing = (mode: GameMode = GAME_MODES.standard): GameState =>
  [
    { type: "SELECT_MODE", mode },
    { type: "SELECT_SIZE", size: 4 },
    { type: "DECK_LOADED", deck: DECK },
  ].reduce<GameState>((s, a) => gameReducer(s, a as GameAction), initialState);

const run = (state: GameState, ...actions: GameAction[]) =>
  actions.reduce(gameReducer, state);

const flip = (id: number): GameAction => ({ type: "FLIP", id });
const statuses = (s: GameState) => s.cards.map((c) => c.status);

describe("gameReducer: setup", () => {
  it("moves through mode -> size -> loading -> playing", () => {
    let s = run(initialState, {
      type: "SELECT_MODE",
      mode: GAME_MODES.standard,
    });
    expect(s.phase).toBe("selectSize");
    s = run(s, { type: "SELECT_SIZE", size: 4 });
    expect(s.phase).toBe("loading");
    s = run(s, { type: "DECK_LOADED", deck: DECK });
    expect(s.phase).toBe("playing");
    expect(statuses(s)).toEqual(["hidden", "hidden", "hidden", "hidden"]);
  });

  it("records and clears a load error", () => {
    let s = run(initialState, { type: "SELECT_SIZE", size: 4 });
    s = run(s, { type: "LOAD_FAILED", message: "boom" });
    expect(s.loadError).toBe("boom");
    expect(run(s, { type: "RETRY_LOAD" }).loadError).toBeNull();
  });

  it("RESET returns to the initial state", () => {
    expect(run(playing(), flip(0), { type: "RESET" })).toEqual(initialState);
  });
});

describe("gameReducer: standard mode", () => {
  it("reveals the first card and starts the clock", () => {
    const s = run(playing(), flip(0));
    expect(statuses(s)[0]).toBe("revealed");
    expect(s.started).toBe(true);
    expect(s.attempts).toBe(0);
  });

  it("ignores flipping the same card twice (no self-match)", () => {
    const once = run(playing(), flip(0));
    const twice = run(once, flip(0));
    expect(twice).toBe(once);
  });

  it("marks a matching pair and counts one attempt", () => {
    const s = run(playing(), flip(0), flip(2));
    expect(statuses(s)).toEqual(["matched", "hidden", "matched", "hidden"]);
    expect(s.attempts).toBe(1);
    expect(s.selected).toEqual([]);
  });

  it("ignores flipping a matched card", () => {
    const s = run(playing(), flip(0), flip(2));
    expect(run(s, flip(0))).toBe(s);
  });

  it("locks on a mismatch, then hides both cards", () => {
    let s = run(playing(), flip(0), flip(1));
    expect(s.locked).toBe(true);
    expect(s.attempts).toBe(1);
    expect(run(s, flip(3))).toBe(s); // clicks ignored while locked
    s = run(s, { type: "HIDE_MISMATCH" });
    expect(s.locked).toBe(false);
    expect(statuses(s)).toEqual(["hidden", "hidden", "hidden", "hidden"]);
  });

  it("goes to finishing when every card is matched", () => {
    const s = run(playing(), flip(0), flip(2), flip(1), flip(3));
    expect(s.phase).toBe("finishing");
    expect(s.attempts).toBe(2);
    expect(run(s, flip(0))).toBe(s);
  });

  it("finishes only after the finishing phase", () => {
    expect(run(playing(), { type: "FINISH" }).phase).toBe("playing");
    const s = run(playing(), flip(0), flip(2), flip(1), flip(3), {
      type: "CELEBRATE_NEXT",
    });
    expect(s.celebrated).toBe(1);
    expect(run(s, { type: "FINISH" }).phase).toBe("completed");
  });

  it("ticks only after the first flip and while playing", () => {
    expect(run(playing(), { type: "TICK" }).seconds).toBe(0);
    expect(run(playing(), flip(0), { type: "TICK" }).seconds).toBe(1);
    const done = run(playing(), flip(0), flip(2), flip(1), flip(3));
    expect(run(done, { type: "TICK" }).seconds).toBe(0);
  });
});

describe("gameReducer: Eden mode", () => {
  it("toggles cards freely and never matches or counts", () => {
    let s = run(playing(GAME_MODES.edenMode), flip(0), flip(2));
    expect(statuses(s)).toEqual(["revealed", "hidden", "revealed", "hidden"]);
    expect(s.attempts).toBe(0);
    s = run(s, flip(0));
    expect(statuses(s)[0]).toBe("hidden");
    expect(s.phase).toBe("playing");
  });
});

describe("gameReducer: server game id", () => {
  it("stores the id and clears it on reset", () => {
    const s = run(playing(), flip(0), { type: "GAME_STARTED", gameId: "g1" });
    expect(s.gameId).toBe("g1");
    expect(run(s, { type: "RESET" }).gameId).toBeNull();
  });
});

describe("gameReducer: two-player mode", () => {
  const twoPlayer = () => playing(GAME_MODES.twoPlayer);

  it("starts with Player 1 and no pairs", () => {
    const s = twoPlayer();
    expect(s.currentPlayer).toBe(0);
    expect(s.pairsFound).toEqual([0, 0]);
  });

  it("gives a found pair to the current player, who keeps the turn", () => {
    const s = run(twoPlayer(), flip(0), flip(2));
    expect(s.pairsFound).toEqual([1, 0]);
    expect(s.currentPlayer).toBe(0);
    expect(s.cards[0].owner).toBe(0);
    expect(s.cards[2].owner).toBe(0);
  });

  it("passes the turn after a miss", () => {
    let s = run(twoPlayer(), flip(0), flip(1));
    expect(s.currentPlayer).toBe(0); // still Player 1 while the cards show
    s = run(s, { type: "HIDE_MISMATCH" });
    expect(s.currentPlayer).toBe(1);
    s = run(s, flip(1), flip(3));
    expect(s.pairsFound).toEqual([0, 1]);
    expect(s.cards[1].owner).toBe(1);
  });

  it("finishes when every pair is found", () => {
    const s = run(
      twoPlayer(),
      flip(0),
      flip(1),
      { type: "HIDE_MISMATCH" },
      flip(0),
      flip(2),
      flip(1),
      flip(3),
    );
    expect(s.phase).toBe("finishing");
    expect(s.pairsFound).toEqual([0, 2]);
  });

  it("doesn't track owners or turns in standard mode", () => {
    const s = run(playing(), flip(0), flip(1), { type: "HIDE_MISMATCH" });
    expect(s.currentPlayer).toBe(0);
    const m = run(s, flip(0), flip(2));
    expect(m.cards[0].owner).toBeUndefined();
    expect(m.pairsFound).toEqual([0, 0]);
  });
});
