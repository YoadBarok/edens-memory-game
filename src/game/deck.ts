import type { BoardSize } from "../constants/boardSizes";
import { shuffle } from "../utils/array";

/** Picks size²/2 distinct images and returns each twice, shuffled. */
export const createDeck = (size: BoardSize, images: readonly string[]) => {
  const pairCount = (size * size) / 2;
  const unique = [...new Set(images)];
  if (unique.length < pairCount) {
    throw new Error(
      `Need ${pairCount} different images for a ${size}x${size} board, got ${unique.length}`,
    );
  }
  const picked = shuffle(unique).slice(0, pairCount);
  return shuffle([...picked, ...picked]);
};
