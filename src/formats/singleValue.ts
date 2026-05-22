import { readUint16LE, writeUint16LE } from "../bytes.js";
import { FormatId, MAX_VALUE, MIN_VALUE } from "../constants.js";
import { asciiToBytes, bytesToAscii } from "../asciiCodec.js";
import { countNonZero } from "../bag.js";

export function tryEncodeSingleValue(
  freq: Uint16Array,
  n: number,
): string | null {
  if (countNonZero(freq) !== 1) return null;
  let value = MIN_VALUE;
  for (let v = MIN_VALUE; v <= MAX_VALUE; v++) {
    if (freq[v]! > 0) {
      value = v;
      break;
    }
  }
  const buf = new Uint8Array(4);
  writeUint16LE(buf, 0, value);
  writeUint16LE(buf, 2, n);
  return FormatId.SINGLE_VALUE + bytesToAscii(buf);
}

export function decodeSingleValueFromAscii(rest: string): number[] {
  const buf = asciiToBytes(rest);
  const value = readUint16LE(buf, 0);
  const n = readUint16LE(buf, 2);
  return Array.from({ length: n }, () => value);
}
