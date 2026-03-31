import { describe, it, expect } from "vitest";
import {
  getStitchCountForRound,
  getIncreasePositions,
  getTotalStitches,
  isIncreasePosition,
} from "@/shared/utils/roundCalculation";

describe("getStitchCountForRound", () => {
  it("returns 6 for round 1", () => {
    expect(getStitchCountForRound(1)).toBe(6);
  });

  it("returns 12 for round 2", () => {
    expect(getStitchCountForRound(2)).toBe(12);
  });

  it("returns 6*N for round N", () => {
    for (let n = 1; n <= 10; n++) {
      expect(getStitchCountForRound(n)).toBe(6 * n);
    }
  });

  it("throws for round 0 or negative", () => {
    expect(() => getStitchCountForRound(0)).toThrow();
    expect(() => getStitchCountForRound(-1)).toThrow();
  });
});

describe("getIncreasePositions", () => {
  it("returns all positions for round 1 (no increases — base round)", () => {
    expect(getIncreasePositions(1)).toEqual([]);
  });

  it("returns increase positions for round 2 (6 increases in 12 stitches)", () => {
    const positions = getIncreasePositions(2);
    expect(positions).toHaveLength(6);
    expect(positions).toEqual([1, 3, 5, 7, 9, 11]);
  });

  it("returns correct positions for round 3", () => {
    const positions = getIncreasePositions(3);
    expect(positions).toHaveLength(6);
    expect(positions).toEqual([2, 5, 8, 11, 14, 17]);
  });

  it("returns correct positions for round 4", () => {
    const positions = getIncreasePositions(4);
    expect(positions).toHaveLength(6);
    expect(positions).toEqual([3, 7, 11, 15, 19, 23]);
  });
});

describe("isIncreasePosition", () => {
  it("returns false for any position in round 1", () => {
    for (let i = 0; i < 6; i++) {
      expect(isIncreasePosition(1, i)).toBe(false);
    }
  });

  it("returns true for increase positions in round 2", () => {
    expect(isIncreasePosition(2, 1)).toBe(true);
    expect(isIncreasePosition(2, 3)).toBe(true);
    expect(isIncreasePosition(2, 0)).toBe(false);
    expect(isIncreasePosition(2, 2)).toBe(false);
  });
});

describe("getTotalStitches", () => {
  it("returns 6 for 1 round", () => {
    expect(getTotalStitches(1)).toBe(6);
  });

  it("returns 18 for 2 rounds", () => {
    expect(getTotalStitches(2)).toBe(18);
  });

  it("returns sum of 6*n for n=1..N", () => {
    expect(getTotalStitches(6)).toBe(3 * 6 * 7);
  });
});
