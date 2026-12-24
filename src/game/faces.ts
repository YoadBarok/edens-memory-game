import type { BoardSize } from "../constants/boardSizes";
import { shuffle } from "../utils/array";

/**
 * The card faces for one game: family photos first (a random pick if
 * there are more than needed), topped up with emoji when there are fewer.
 */
export const pickFaces = (
  size: BoardSize,
  photos: readonly string[],
  emoji: readonly string[],
) => {
  const pairCount = (size * size) / 2;
  const picked = shuffle(photos).slice(0, pairCount);
  return [...picked, ...shuffle(emoji).slice(0, pairCount - picked.length)];
};

/** Photo faces are local object URLs; everything else is an emoji. */
export const isPhotoFace = (image: string) => image.startsWith("blob:");
