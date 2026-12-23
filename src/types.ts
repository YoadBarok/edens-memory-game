export type Score = {
  id: number;
  name: string;
  value: number;
  boardSize: number;
  rank?: number;
};

/** The server looks up the score of the finished game itself. */
export type NewScore = { gameId: string; name: string };

export type HighScores = {
  four: Score[];
  six: Score[];
};
