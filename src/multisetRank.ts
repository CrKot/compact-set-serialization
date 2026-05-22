import { rankSubset, unrankSubset } from "./combinatorics.js";
import { DOMAIN_SIZE } from "./constants.js";

function multisetToCombination(sorted: number[]): number[] {
  return sorted.map((a, i) => a + i);
}

function combinationToMultiset(comb: number[]): number[] {
  return comb.map((b, i) => b - i);
}

export function rankMultiset(
  sorted: number[],
  m: number = DOMAIN_SIZE,
): bigint {
  const k = sorted.length;
  const comb = multisetToCombination(sorted);
  return rankSubset(comb, m + k - 1);
}

export function unrankMultiset(
  k: number,
  rank: bigint,
  m: number = DOMAIN_SIZE,
): number[] {
  const comb = unrankSubset(k, rank, m + k - 1);
  return combinationToMultiset(comb);
}
