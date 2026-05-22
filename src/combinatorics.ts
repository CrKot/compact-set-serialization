import { C } from "./binomial.js";

/** Rank strictly increasing subset of size k from {1..universe}. */
export function rankSubset(sortedUnique: number[], universe: number): bigint {
  let r = 0n;
  let prev = 0;
  const n = sortedUnique.length;
  for (let i = 0; i < n; i++) {
    const v = sortedUnique[i]!;
    for (let x = prev + 1; x < v; x++) {
      r += C(universe - x, n - i - 1);
    }
    prev = v;
  }
  return r;
}

export function unrankSubset(
  k: number,
  rank: bigint,
  universe: number,
): number[] {
  const result: number[] = [];
  let r = rank;
  let prev = 0;
  for (let j = 0; j < k; j++) {
    for (let v = prev + 1; v <= universe; v++) {
      const c = C(universe - v, k - j - 1);
      if (r >= c) {
        r -= c;
      } else {
        result.push(v);
        prev = v;
        break;
      }
    }
  }
  return result;
}
