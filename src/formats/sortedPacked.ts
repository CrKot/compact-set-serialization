import { readUint16LE, writeUint16LE } from "../bytes.js";
import { FormatId } from "../constants.js";
import { asciiToBytes, bytesToAscii } from "../asciiCodec.js";

const VALUE_BITS = 9; // 300 < 2^9

export function encodeSortedPacked(sorted: number[]): string {
  const n = sorted.length;
  const byteLen = 2 + Math.ceil((n * VALUE_BITS) / 8);
  const buf = new Uint8Array(byteLen);
  writeUint16LE(buf, 0, n);
  let bitPos = 0;
  for (const v of sorted) {
    for (let b = 0; b < VALUE_BITS; b++) {
      if (v & (1 << b)) {
        const byteIdx = 2 + (bitPos >> 3);
        const bitIdx = bitPos & 7;
        buf[byteIdx]! |= 1 << bitIdx;
      }
      bitPos++;
    }
  }
  return FormatId.SORTED_PACKED + bytesToAscii(buf);
}

export function decodeSortedPackedFromAscii(rest: string): number[] {
  const buf = asciiToBytes(rest);
  const n = readUint16LE(buf, 0);
  const out: number[] = [];
  let bitPos = 0;
  for (let i = 0; i < n; i++) {
    let v = 0;
    for (let b = 0; b < VALUE_BITS; b++) {
      const byteIdx = 2 + (bitPos >> 3);
      const bitIdx = bitPos & 7;
      if (buf[byteIdx]! & (1 << bitIdx)) v |= 1 << b;
      bitPos++;
    }
    out.push(v);
  }
  return out;
}
