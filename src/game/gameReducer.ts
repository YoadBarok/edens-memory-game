import type { BoardSize } from "../constants/boardSizes";
import { GAME_MODES, type GameMode } from "../constants/gameModes";

/** Two-player mode: 0 = Player 1, 1 = Player 2. */
export type PlayerIndex = 0 | 1;

export type CardStatus = "hidden" | "revealed" | "matched";

export type Card = {
  id: number;
  image: string;
  status: CardStatus;
  /** Two-player mode: who found this pair. */
  owner?: PlayerIndex;
};

export type Phase =
  | "selectMode"
  | "selectSize"
  | "loading"
  | "playing"
  | "finishing"
  | "completed";

export type GameState = {
  phase: Phase;
  mode: GameMode | null;
  size: BoardSize | null;
  cards: Card[];
  /** Ids of face-up cards that are not resolved yet (standard mode). */
  selected: number[];
  /** True while a mismatched pair is face up and waiting to flip back. */
  locked: boolean;
  attempts: number;
  seconds: number;
  /** Set on the first flip; the clock only runs after that. */
  started: boolean;
  /** How many cards already show the finish emoji. */
  celebrated: number;
  loadError: string | null;
  /** Server-side game id, used to score and save this game. */
  gameId: string | null;
  /** Two-player mode: whose turn it is and how many pairs each has. */
  currentPlayer: PlayerIndex;
  pairsFound: [number, number];
};

export type GameAction =
  | { type: "SELECT_MODE"; mode: GameMode }
  | { type: "SELECT_SIZE"; size: BoardSize }
  | { type: "DECK_LOADED"; deck: string[] }
  | { type: "LOAD_FAILED"; message: string }
  | { type: "RETRY_LOAD" }
  | { type: "FLIP"; id: number }
  | { type: "HIDE_MISMATCH" }
  | { type: "TICK" }
  | { type: "CELEBRATE_NEXT" }
  | { type: "FINISH" }
  | { type: "GAME_STARTED"; gameId: string }
  | { type: "RESET" };

export const initialState: GameState = {
  phase: "selectMode",
  mode: null,
  size: null,
  cards: [],
  selected: [],
  locked: false,
  attempts: 0,
  seconds: 0,
  started: false,
  celebrated: 0,
  loadError: null,
  gameId: null,
  currentPlayer: 0,
  pairsFound: [0, 0],
};

const setStatus = (cards: Card[], ids: number[], status: CardStatus) =>
  cards.map((card) => (ids.includes(card.id) ? { ...card, status } : card));

const flip = (state: GameState, id: number): GameState => {
  const card = state.cards[id];
  if (state.phase !== "playing" || !card) return state;

  if (state.mode === GAME_MODES.edenMode) {
    const status = card.status === "hidden" ? "revealed" : "hidden";
    return { ...state, cards: setStatus(state.cards, [id], status) };
  }

  if (state.locked || card.status !== "hidden") return state;

  const selected = [...state.selected, id];
  const cards = setStatus(state.cards, [id], "revealed");
  if (selected.length < 2) {
    return { ...state, cards, selected, started: true };
  }

  const [first, second] = selected;
  const attempts = state.attempts + 1;
  if (cards[first].image !== cards[second].image) {
    return { ...state, cards, selected, attempts, locked: true };
  }

  const isTwoPlayer = state.mode === GAME_MODES.twoPlayer;
  const owner = isTwoPlayer ? state.currentPlayer : undefined;
  const matchedCards = setStatus(cards, selected, "matched").map((c) =>
    selected.includes(c.id) ? { ...c, owner } : c,
  );
  const isComplete = matchedCards.every((c) => c.status === "matched");
  // A found pair earns another turn, so currentPlayer stays the same.
  const pairsFound: [number, number] = [...state.pairsFound];
  if (isTwoPlayer) pairsFound[state.currentPlayer] += 1;
  return {
    ...state,
    cards: matchedCards,
    selected: [],
    attempts,
    pairsFound,
    phase: isComplete ? "finishing" : state.phase,
  };
};

export const gameReducer = (
  state: GameState,
  action: GameAction,
): GameState => {
  switch (action.type) {
    case "SELECT_MODE":
      return { ...initialState, phase: "selectSize", mode: action.mode };

    case "SELECT_SIZE":
      return {
        ...state,
        phase: "loading",
        size: action.size,
        loadError: null,
      };

    case "DECK_LOADED":
      if (state.phase !== "loading") return state;
      return {
        ...state,
        phase: "playing",
        cards: action.deck.map((image, id) => ({
          id,
          image,
          status: "hidden",
        })),
      };

    case "LOAD_FAILED":
      return { ...state, loadError: action.message };

    case "RETRY_LOAD":
      return { ...state, loadError: null };

    case "FLIP":
      return flip(state, action.id);

    case "HIDE_MISMATCH":
      if (!state.locked) return state;
      return {
        ...state,
        cards: setStatus(state.cards, state.selected, "hidden"),
        selected: [],
        locked: false,
        // A miss passes the turn to the other player.
        currentPlayer:
          state.mode === GAME_MODES.twoPlayer
            ? ((1 - state.currentPlayer) as PlayerIndex)
            : state.currentPlayer,
      };

    case "TICK":
      if (state.phase !== "playing" || !state.started) return state;
      return { ...state, seconds: state.seconds + 1 };

    case "CELEBRATE_NEXT":
      if (state.phase !== "finishing") return state;
      return { ...state, celebrated: state.celebrated + 1 };

    case "FINISH":
      if (state.phase !== "finishing") return state;
      return { ...state, phase: "completed" };

    case "GAME_STARTED":
      return { ...state, gameId: action.gameId };

    case "RESET":
      return initialState;
  }
};
