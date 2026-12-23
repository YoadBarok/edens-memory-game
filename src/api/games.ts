import type { BoardSize } from "../constants/boardSizes";
import { apiClient } from "./client";

export type GameResult = {
  score: number;
  seconds: number;
  attempts: number;
  rank: number;
};

/** Tells the server a game started; it records the start time itself. */
export const startGame = async (boardSize: BoardSize) => {
  const { data } = await apiClient.post<{ id: string }>("/games", {
    boardSize,
  });
  return data.id;
};

/** The server checks the result, measures the time and computes the score. */
export const finishGame = async (gameId: string, attempts: number) => {
  const { data } = await apiClient.post<GameResult>(`/games/${gameId}/finish`, {
    attempts,
  });
  return data;
};
