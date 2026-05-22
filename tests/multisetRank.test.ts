import { describe, expect, it } from "vitest";
import { canonicalize } from "../src/bag.js";
import { rankMultiset, unrankMultiset } from "../src/multisetRank.js";

function bruteRanks(m: number, k: number): Map<string, bigint> {
  const map = new Map<string, bigint>();
  let rank = 0n;
  const walk = (prefix: number[], start: number) => {
    if (prefix.length === k) {
      map.set(prefix.join(","), rank++);
      return;
    }
    for (let v = start; v <= m; v++) walk([...prefix, v], v);
  };
  walk([], 1);
  return map;
}

describe("multisetRank", () => {
  it("matches brute force for small k", () => {
    const brute = bruteRanks(5, 4);
    for (const [key, expected] of brute) {
      const sorted = key.split(",").map(Number);
      expect(rankMultiset(sorted, 5)).toBe(expected);
      expect(unrankMultiset(4, expected, 5)).toEqual(sorted);
    }
  });

  it("round-trips sample bags", () => {
    const samples = [
      [1, 1, 1, 1, 1],
      [1, 2, 3, 4, 5],
      [1, 1, 2, 3, 300],
    ];
    for (const nums of samples) {
      const sorted = canonicalize(nums);
      const r = rankMultiset(sorted);
      expect(unrankMultiset(sorted.length, r)).toEqual(sorted);
    }
  });
});
