export const BOARD_SIZES = {
  small: 4,
  big: 6,
} as const;

export type BoardSize = (typeof BOARD_SIZES)[keyof typeof BOARD_SIZES];

export const boardLabel = (size: BoardSize) => `${size}x${size}`;
