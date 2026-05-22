import { bytesToBigint, bigintToBytes } from "../bytes.js";
import { rankSubset, unrankSubset } from "../combinatorics.js";
import { DOMAIN_SIZE, FormatId } from "../constants.js";
import { asciiToBytes, bytesToAscii } from "../asciiCodec.js";
import { isAllUnique } from "../bag.js";

export function tryEncodeCombinatorial(
  sorted: number[],
  freq: Uint16Array,
): string | null {
  const n = sorted.length;
  if (!isAllUnique(freq, n)) return null;
  const rank = rankSubset(sorted, DOMAIN_SIZE);
  const payload = bigintToBytes(rank);
  const len = new Uint8Array(2 + payload.length);
  len[0] = (n >> 8) & 0xff;
  len[1] = n & 0xff;
  len.set(payload, 2);
  return FormatId.COMBINATORIAL + bytesToAscii(len);
}

export function decodeCombinatorial(payload: Uint8Array): number[] {
  const n = (payload[0]! << 8) | payload[1]!;
  const rank = bytesToBigint(payload.subarray(2));
  return unrankSubset(n, rank, DOMAIN_SIZE);
}

export function decodeCombinatorialFromAscii(rest: string): number[] {
  return decodeCombinatorial(asciiToBytes(rest));
}
