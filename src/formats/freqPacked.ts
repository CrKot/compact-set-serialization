import {
  readUint16LE,
  readVarint,
  writeUint16LE,
  writeVarint,
} from "../bytes.js";
import {
  BITS_PER_COUNT,
  DOMAIN_SIZE,
  FormatId,
  MAX_VALUE,
  MIN_VALUE,
} from "../constants.js";
import { asciiToBytes, bytesToAscii } from "../asciiCodec.js";
import { countNonZero, expandFromFreq } from "../bag.js";

const DENSE_BYTES = (DOMAIN_SIZE * BITS_PER_COUNT) / 8; // 375

function packDense(freq: Uint16Array): Uint8Array {
  const out = new Uint8Array(DENSE_BYTES);
  let bitPos = 0;
  for (let v = MIN_VALUE; v <= MAX_VALUE; v++) {
    let c = freq[v]!;
    for (let b = 0; b < BITS_PER_COUNT; b++) {
      if (c & 1) {
        const byteIdx = bitPos >> 3;
        const bitIdx = bitPos & 7;
        out[byteIdx]! |= 1 << bitIdx;
      }
      c >>= 1;
      bitPos++;
    }
  }
  return out;
}

function unpackDense(payload: Uint8Array): Uint16Array {
  const freq = new Uint16Array(MAX_VALUE + 1);
  let bitPos = 0;
  for (let v = MIN_VALUE; v <= MAX_VALUE; v++) {
    let c = 0;
    for (let b = 0; b < BITS_PER_COUNT; b++) {
      const byteIdx = bitPos >> 3;
      const bitIdx = bitPos & 7;
      if (payload[byteIdx]! & (1 << bitIdx)) c |= 1 << b;
      bitPos++;
    }
    freq[v] = c;
  }
  return freq;
}

function packSparse(freq: Uint16Array, n: number): Uint8Array {
  const pairs: { v: number; c: number }[] = [];
  for (let v = MIN_VALUE; v <= MAX_VALUE; v++) {
    if (freq[v]! > 0) pairs.push({ v, c: freq[v]! });
  }
  const chunks: number[] = [
    n & 0xff,
    (n >> 8) & 0xff,
    pairs.length & 0xff,
    (pairs.length >> 8) & 0xff,
  ];
  for (const { v, c } of pairs) {
    chunks.push(v & 0xff, (v >> 8) & 0xff);
    chunks.push(...writeVarint(c));
  }
  return new Uint8Array(chunks);
}

function unpackSparse(payload: Uint8Array): Uint16Array {
  const n = readUint16LE(payload, 0);
  const m = readUint16LE(payload, 2);
  const freq = new Uint16Array(MAX_VALUE + 1);
  let off = 4;
  for (let i = 0; i < m; i++) {
    const v = payload[off]! | (payload[off + 1]! << 8);
    off += 2;
    const { value: c, next } = readVarint(payload, off);
    off = next;
    freq[v] = c;
  }
  let sum = 0;
  for (let v = MIN_VALUE; v <= MAX_VALUE; v++) sum += freq[v]!;
  if (sum !== n) throw new Error(`Sparse freq sum ${sum} != n ${n}`);
  return freq;
}

export function encodeFreqPacked(freq: Uint16Array, n: number): string {
  const m = countNonZero(freq);
  const dense = packDense(freq);
  const sparse = packSparse(freq, n);
  const useDense = m >= 150 || n >= 400;
  const payload = useDense ? dense : sparse;
  const flag = useDense ? 1 : 0;
  const wrapped = new Uint8Array(1 + payload.length);
  wrapped[0] = flag;
  wrapped.set(payload, 1);
  return FormatId.FREQ_PACKED + bytesToAscii(wrapped);
}

export function decodeFreqPackedFromAscii(rest: string): number[] {
  const wrapped = asciiToBytes(rest);
  const flag = wrapped[0]!;
  const payload = wrapped.subarray(1);
  const freq = flag === 1 ? unpackDense(payload) : unpackSparse(payload);
  return expandFromFreq(freq);
}
