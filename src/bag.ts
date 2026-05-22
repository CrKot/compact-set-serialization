import { MAX_VALUE, MIN_VALUE } from "./constants.js";

export function canonicalize(nums: number[]): number[] {
  return [...nums].sort((a, b) => a - b);
}

export function buildFreq(nums: number[]): Uint16Array {
  const freq = new Uint16Array(MAX_VALUE + 1);
  for (const x of nums) freq[x]++;
  return freq;
}

export function expandFromFreq(freq: Uint16Array): number[] {
  const out: number[] = [];
  for (let v = MIN_VALUE; v <= MAX_VALUE; v++) {
    for (let i = 0; i < freq[v]; i++) out.push(v);
  }
  return out;
}

export function sameBag(a: number[], b: number[]): boolean {
  if (a.length !== b.length) return false;
  const fa = buildFreq(a);
  const fb = buildFreq(b);
  for (let v = MIN_VALUE; v <= MAX_VALUE; v++) {
    if (fa[v] !== fb[v]) return false;
  }
  return true;
}

export function countNonZero(freq: Uint16Array): number {
  let m = 0;
  for (let v = MIN_VALUE; v <= MAX_VALUE; v++) if (freq[v] > 0) m++;
  return m;
}

export function isAllUnique(freq: Uint16Array, n: number): boolean {
  if (n === 0) return true;
  for (let v = MIN_VALUE; v <= MAX_VALUE; v++) {
    if (freq[v] > 1) return false;
  }
  return true;
}
