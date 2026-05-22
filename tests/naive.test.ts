import { describe, expect, it } from "vitest";
import { naiveDeserialize, naiveSerialize } from "../src/naive.js";

describe("naive", () => {
  it("sorts on serialize", () => {
    expect(naiveSerialize([300, 1, 50])).toBe("1,50,300");
  });

  it("round-trips", () => {
    const nums = [5, 1, 3, 3, 2];
    expect(naiveDeserialize(naiveSerialize(nums))).toEqual([1, 2, 3, 3, 5]);
  });
});
