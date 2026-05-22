import { binomialCoefficient } from "./binomial.js";

/**
 * Вычисляет лексикографический rank строго возрастающего подмножества.
 *
 * @param sortedUnique Отсортированные уникальные значения.
 * @param universe Размер домена `1..universe`.
 * @returns Rank подмножества в диапазоне допустимых комбинаций.
 */
export function rankSubset(sortedUnique: number[], universe: number): bigint {
  let rank = 0n;
  let previousValue = 0;
  const subsetSize = sortedUnique.length;
  for (let itemIndex = 0; itemIndex < subsetSize; itemIndex++) {
    const value = sortedUnique[itemIndex]!;
    for (
      let skippedValue = previousValue + 1;
      skippedValue < value;
      skippedValue++
    ) {
      rank += binomialCoefficient(
        universe - skippedValue,
        subsetSize - itemIndex - 1,
      );
    }
    previousValue = value;
  }
  return rank;
}

/**
 * Восстанавливает подмножество по лексикографическому rank.
 *
 * @param subsetSize Размер подмножества.
 * @param rank Rank, полученный из {@link rankSubset}.
 * @param universe Размер домена `1..universe`.
 * @returns Отсортированное уникальное подмножество.
 */
export function unrankSubset(
  subsetSize: number,
  rank: bigint,
  universe: number,
): number[] {
  const result: number[] = [];
  let remainingRank = rank;
  let previousValue = 0;
  for (let itemIndex = 0; itemIndex < subsetSize; itemIndex++) {
    for (
      let candidateValue = previousValue + 1;
      candidateValue <= universe;
      candidateValue++
    ) {
      const skippedCount = binomialCoefficient(
        universe - candidateValue,
        subsetSize - itemIndex - 1,
      );
      if (remainingRank >= skippedCount) {
        remainingRank -= skippedCount;
      } else {
        result.push(candidateValue);
        previousValue = candidateValue;
        break;
      }
    }
  }
  return result;
}
