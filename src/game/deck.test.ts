import { describe, expect, it } from "vitest";
import { createDeck } from "./deck";

const IMAGES = Array.from({ length: 20 }, (_, i) => `img${i}`);

describe("createDeck", () => {
  it.each([4, 6] as const)("builds %ix%i pairs", (size) => {
    const deck = createDeck(size, IMAGES);
    expect(deck).toHaveLength(size * size);
    const counts = new Map<string, number>();
    deck.forEach((img) => counts.set(img, (counts.get(img) ?? 0) + 1));
    expect([...counts.values()].every((n) => n === 2)).toBe(true);
  });

  it("does not mutate the input", () => {
    const input = [...IMAGES];
    createDeck(6, input);
    expect(input).toEqual(IMAGES);
  });

  it("throws when there are not enough distinct images", () => {
    expect(() => createDeck(6, ["a", "b", "a"])).toThrow(/Need 18/);
  });
});
