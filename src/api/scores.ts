import type { HighScores, NewScore, Score } from "../types";
import { apiClient } from "./client";

export const getTopTenScores = async () => {
  const { data } = await apiClient.get<HighScores>("/score/top-ten");
  return data;
};

export const createScore = async (score: NewScore) => {
  const { data } = await apiClient.post<Score>("/score", score);
  return data;
};
