import { describe, expect, it } from "vitest";
import { MAX_SCORE } from "../constants/score";
import { calculateScore, formatTime, ordinal, starRating } from "./scoring";

describe("calculateScore", () => {
  it("divides the max score by time x attempts", () => {
    expect(calculateScore(10, 10)).toBe(MAX_SCORE / 100);
  });

  it("stays finite when time or attempts is 0", () => {
    expect(calculateScore(0, 8)).toBe(Math.floor(MAX_SCORE / 8));
    expect(calculateScore(0, 0)).toBe(MAX_SCORE);
  });
});

describe("ordinal", () => {
  it.each([
    [1, "1st"],
    [2, "2nd"],
    [3, "3rd"],
    [4, "4th"],
    [11, "11th"],
    [12, "12th"],
    [13, "13th"],
    [21, "21st"],
    [22, "22nd"],
    [111, "111th"],
  ])("%i -> %s", (n, expected) => {
    expect(ordinal(n)).toBe(expected);
  });
});

describe("starRating", () => {
  it.each([
    [8, 8, 3],
    [8, 13, 3],
    [8, 14, 2],
    [8, 20, 2],
    [8, 21, 1],
    [18, 0, 3],
  ])("%i pairs in %i attempts -> %i stars", (pairs, attempts, stars) => {
    expect(starRating(pairs, attempts)).toBe(stars);
  });
});

describe("formatTime", () => {
  it.each([
    [0, "0:00"],
    [9, "0:09"],
    [75, "1:15"],
    [600, "10:00"],
  ])("%i -> %s", (seconds, expected) => {
    expect(formatTime(seconds)).toBe(expected);
  });
});
