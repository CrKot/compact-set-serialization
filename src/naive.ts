import { canonicalize } from "./bag.js";

export function naiveSerialize(nums: number[]): string {
  return canonicalize(nums).join(",");
}

export function naiveDeserialize(s: string): number[] {
  if (s.length === 0) return [];
  return s.split(",").map((x) => parseInt(x, 10));
}

export function naiveLength(nums: number[]): number {
  return naiveSerialize(nums).length;
}
