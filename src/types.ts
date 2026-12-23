export type Score = {
  id: number;
  name: string;
  value: number;
  boardSize: number;
  rank?: number;
};

export type NewScore = Pick<Score, "name" | "value" | "boardSize">;

export type HighScores = {
  four: Score[];
  six: Score[];
};
