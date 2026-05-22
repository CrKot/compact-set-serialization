import { readUint16LE, writeUint16LE } from "../bytes.js";
import { DOMAIN_SIZE, FormatId, MAX_VALUE, MIN_VALUE } from "../constants.js";
import { asciiToBytes, bytesToAscii } from "../asciiCodec.js";
import { countNonZero } from "../bag.js";

export function tryEncodeUniform(freq: Uint16Array, n: number): string | null {
  const m = countNonZero(freq);
  if (m !== DOMAIN_SIZE) return null;
  const k = freq[MIN_VALUE];
  if (k === undefined || k * DOMAIN_SIZE !== n) return null;
  for (let v = MIN_VALUE + 1; v <= MAX_VALUE; v++) {
    if (freq[v] !== k) return null;
  }
  const buf = new Uint8Array(2);
  writeUint16LE(buf, 0, k);
  return FormatId.UNIFORM_COUNT + bytesToAscii(buf);
}

export function decodeUniformFromAscii(rest: string): number[] {
  const buf = asciiToBytes(rest);
  const k = readUint16LE(buf, 0);
  const out: number[] = [];
  for (let v = MIN_VALUE; v <= MAX_VALUE; v++) {
    for (let i = 0; i < k; i++) out.push(v);
  }
  return out;
}
