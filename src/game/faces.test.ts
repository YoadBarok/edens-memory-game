import { describe, expect, it } from "vitest";
import { isPhotoFace, pickFaces } from "./faces";

const photos = (n: number) => Array.from({ length: n }, (_, i) => `blob:p${i}`);
const EMOJI = Array.from({ length: 20 }, (_, i) => `e${i}`);

describe("pickFaces", () => {
  it("uses only photos when there are enough", () => {
    const faces = pickFaces(4, photos(12), EMOJI);
    expect(faces).toHaveLength(8);
    expect(faces.every(isPhotoFace)).toBe(true);
    expect(new Set(faces).size).toBe(8);
  });

  it("tops up with emoji when there are too few photos", () => {
    const faces = pickFaces(6, photos(5), EMOJI);
    expect(faces).toHaveLength(18);
    expect(faces.filter(isPhotoFace)).toHaveLength(5);
    expect(new Set(faces).size).toBe(18);
  });

  it("is all emoji without photos", () => {
    expect(pickFaces(4, [], EMOJI).some(isPhotoFace)).toBe(false);
  });
});
