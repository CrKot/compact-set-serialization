import { MAX_N, MAX_VALUE, MIN_N, MIN_VALUE } from "./constants.js";

export function validateInput(nums: number[]): void {
  if (
    !Number.isInteger(nums.length) ||
    nums.length < MIN_N ||
    nums.length > MAX_N
  ) {
    throw new Error(
      `Invalid length: ${nums.length}, expected ${MIN_N}..${MAX_N}`,
    );
  }
  for (let i = 0; i < nums.length; i++) {
    const x = nums[i];
    if (!Number.isInteger(x) || x < MIN_VALUE || x > MAX_VALUE) {
      throw new Error(
        `Invalid value at index ${i}: ${x}, expected ${MIN_VALUE}..${MAX_VALUE}`,
      );
    }
  }
}
