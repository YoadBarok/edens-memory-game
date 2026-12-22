export const GAME_MODES = {
  standard: "standard",
  edenMode: "edenMode",
} as const;

export type GameMode = (typeof GAME_MODES)[keyof typeof GAME_MODES];
