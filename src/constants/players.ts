import type { PlayerIndex } from "../game/gameReducer";

export const PLAYERS: Record<PlayerIndex, { name: string; icon: string }> = {
  0: { name: "Player 1", icon: "🦄" },
  1: { name: "Player 2", icon: "⭐" },
};
