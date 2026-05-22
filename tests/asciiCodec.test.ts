import { describe, expect, it } from "vitest";
import { asciiToBytes, bytesToAscii, isAsciiOnly } from "../src/asciiCodec.js";

describe("asciiCodec", () => {
  it("round-trips random bytes", () => {
    const bytes = new Uint8Array([0, 1, 127, 255, 42, 99]);
    const encoded = bytesToAscii(bytes);
    expect(isAsciiOnly(encoded)).toBe(true);
    expect(asciiToBytes(encoded)).toEqual(bytes);
  });

  it("empty", () => {
    expect(bytesToAscii(new Uint8Array(0))).toBe("");
    expect(asciiToBytes("")).toEqual(new Uint8Array(0));
  });
});
