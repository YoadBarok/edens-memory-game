import { describe, expect, it } from "vitest";
import { MAX_SCORE } from "../constants/score";
import { calculateScore, ordinal } from "./scoring";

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
