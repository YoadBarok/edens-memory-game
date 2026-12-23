import { MAX_SCORE } from "../constants/score";

export const calculateScore = (seconds: number, attempts: number) =>
  Math.floor(MAX_SCORE / (Math.max(1, seconds) * Math.max(1, attempts)));

/** 1 -> "1st", 12 -> "12th", 22 -> "22nd" */
export const ordinal = (n: number) => {
  const lastTwo = n % 100;
  if (lastTwo >= 11 && lastTwo <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
};

/**
 * 1–3 stars based on how close the attempts came to perfect play
 * (one attempt per pair).
 */
export const starRating = (pairs: number, attempts: number) => {
  const accuracy = pairs / Math.max(pairs, attempts);
  if (accuracy >= 0.6) return 3;
  if (accuracy >= 0.4) return 2;
  return 1;
};

/** 75 -> "1:15" */
export const formatTime = (seconds: number) => {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
};
