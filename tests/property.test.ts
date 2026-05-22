import { describe, expect, it } from "vitest";
import { sameBag } from "../src/bag.js";
import { naiveSerialize } from "../src/naive.js";
import { deserialize, serialize } from "../src/serialize.js";
import { randomBag } from "./fixtures.js";

describe("property", () => {
  it("10_000 random bags with n >= 50", () => {
    for (let caseIndex = 0; caseIndex < 10_000; caseIndex++) {
      const itemCount = 50 + (caseIndex % 951);
      const bag = randomBag(itemCount, caseIndex + 1000);
      const compact = serialize(bag);
      const naive = naiveSerialize(bag);
      expect(sameBag(bag, deserialize(compact))).toBe(true);
      expect(compact.length).toBeLessThanOrEqual(Math.floor(naive.length / 2));
    }
  }, 120_000);
});
