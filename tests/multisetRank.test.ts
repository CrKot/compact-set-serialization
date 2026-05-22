import { describe, expect, it } from "vitest";
import { canonicalize } from "../src/bag.js";
import { rankMultiset, unrankMultiset } from "../src/multisetRank.js";

/**
 * Строит полный словарь rank для маленьких мультимножеств перебором.
 *
 * @param domainSize Размер тестового домена.
 * @param itemCount Количество элементов в мультимножестве.
 * @returns Map от сериализованного массива к его порядковому номеру.
 */
function bruteRanks(domainSize: number, itemCount: number): Map<string, bigint> {
  const ranks = new Map<string, bigint>();
  let rank = 0n;
  /**
   * Рекурсивно перебирает неубывающие префиксы мультимножества.
   *
   * @param prefix Уже выбранные значения.
   * @param start Минимальное значение для следующей позиции.
   */
  const walk = (prefix: number[], start: number): void => {
    if (prefix.length === itemCount) {
      ranks.set(prefix.join(","), rank++);
      return;
    }
    for (let value = start; value <= domainSize; value++) {
      walk([...prefix, value], value);
    }
  };
  walk([], 1);
  return ranks;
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
    for (const numbers of samples) {
      const sorted = canonicalize(numbers);
      const rank = rankMultiset(sorted);
      expect(unrankMultiset(sorted.length, rank)).toEqual(sorted);
    }
  });
});
