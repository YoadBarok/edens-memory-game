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
