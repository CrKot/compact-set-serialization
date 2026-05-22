import { describe, expect, it } from "vitest";
import { sameBag } from "../src/bag.js";
import { compressionRatio, mustMeetStrictRatio } from "../src/compression.js";
import { isAsciiOnly } from "../src/asciiCodec.js";
import { naiveLength, naiveSerialize } from "../src/naive.js";
import { deserialize, serialize } from "../src/serialize.js";
import { FIXTURES } from "./fixtures.js";

describe("serialize / deserialize", () => {
  for (const fx of FIXTURES) {
    it(`round-trip: ${fx.label}`, () => {
      const compact = serialize(fx.input);
      expect(isAsciiOnly(compact)).toBe(true);
      const restored = deserialize(compact);
      expect(sameBag(fx.input, restored)).toBe(true);
    });

    it(`compression: ${fx.label}`, () => {
      const naive = naiveSerialize(fx.input);
      const compact = serialize(fx.input);
      const naiveLen = naive.length;
      const ratio = compressionRatio(naiveLen, compact.length);
      if (fx.strict) {
        expect(compact.length).toBeLessThanOrEqual(Math.floor(naiveLen / 2));
        expect(ratio).toBeGreaterThanOrEqual(2);
      } else {
        expect(compact.length).toBeLessThan(naiveLen);
        if (mustMeetStrictRatio(naiveLen, fx.input.length)) {
          expect(ratio).toBeGreaterThanOrEqual(2);
        }
      }
    });
  }
});
