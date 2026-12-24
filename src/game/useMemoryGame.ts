import { useEffect, useMemo, useReducer } from "react";
import { startGame } from "../api/games";
import { fetchImages } from "../api/images";
import type { BoardSize } from "../constants/boardSizes";
import { GAME_MODES, type GameMode } from "../constants/gameModes";
import { FALLBACK_IMAGES } from "../constants/fallbackImages";
import { FINISH_STEP_MS, MISMATCH_DELAY_MS } from "../constants/timing";
import { getErrorMessage } from "../utils/errors";
import { createDeck } from "./deck";
import { pickFaces } from "./faces";
import { gameReducer, initialState } from "./gameReducer";

/** Game state plus the side effects that drive it (fetching, timers). */
export const useMemoryGame = ({
  photos = [],
}: {
  /** Family photo faces to use first (the 📸 card set); empty for emoji. */
  photos?: readonly string[];
} = {}) => {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const { phase, size, loadError, locked, celebrated } = state;
  const cardCount = state.cards.length;
  const isStandardGameStarted =
    state.started && state.mode === GAME_MODES.standard;

  // Fetch images and build the deck when a size is picked (or on retry).
  useEffect(() => {
    if (phase !== "loading" || size === null || loadError) return;
    let cancelled = false;
    fetchImages()
      // Offline or server down: play with the built-in set instead.
      .catch(() => FALLBACK_IMAGES)
      .then((images) => {
        if (!cancelled) {
          const faces = pickFaces(size, photos, images);
          dispatch({ type: "DECK_LOADED", deck: createDeck(size, faces) });
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          dispatch({ type: "LOAD_FAILED", message: getErrorMessage(error) });
        }
      });
    return () => {
      cancelled = true;
    };
    // Photos are read when the deck is built; changing them later must not
    // rebuild a game in progress.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, size, loadError]);

  // Register the game with the server on the first flip, so it can time it.
  // If this fails the game still works; it just can't be saved.
  useEffect(() => {
    if (!isStandardGameStarted || size === null) return;
    let cancelled = false;
    startGame(size)
      .then((gameId) => {
        if (!cancelled) dispatch({ type: "GAME_STARTED", gameId });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isStandardGameStarted, size]);

  // Flip a mismatched pair back after a short look.
  useEffect(() => {
    if (!locked) return;
    const timeout = setTimeout(
      () => dispatch({ type: "HIDE_MISMATCH" }),
      MISMATCH_DELAY_MS,
    );
    return () => clearTimeout(timeout);
  }, [locked]);

  // One interval for the clock, from the first flip until the last match.
  const isClockRunning = phase === "playing" && isStandardGameStarted;
  useEffect(() => {
    if (!isClockRunning) return;
    const interval = setInterval(() => dispatch({ type: "TICK" }), 1000);
    return () => clearInterval(interval);
  }, [isClockRunning]);

  // Turn the cards into the finish emoji one by one, then show the result.
  useEffect(() => {
    if (phase !== "finishing") return;
    const next = celebrated < cardCount ? "CELEBRATE_NEXT" : "FINISH";
    const timeout = setTimeout(() => dispatch({ type: next }), FINISH_STEP_MS);
    return () => clearTimeout(timeout);
  }, [phase, celebrated, cardCount]);

  const actions = useMemo(
    () => ({
      selectMode: (mode: GameMode) => dispatch({ type: "SELECT_MODE", mode }),
      selectSize: (size: BoardSize) => dispatch({ type: "SELECT_SIZE", size }),
      retryLoad: () => dispatch({ type: "RETRY_LOAD" }),
      flip: (id: number) => dispatch({ type: "FLIP", id }),
      reset: () => dispatch({ type: "RESET" }),
      /** A fresh deck with the same mode and board size. */
      playAgain: (mode: GameMode, size: BoardSize) => {
        dispatch({ type: "SELECT_MODE", mode });
        dispatch({ type: "SELECT_SIZE", size });
      },
    }),
    [],
  );

  return { state, ...actions };
};
