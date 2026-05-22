import { bytesToBigint, bigintToBytes } from "../bytes.js";
import { FormatId } from "../constants.js";
import { asciiToBytes, bytesToAscii } from "../asciiCodec.js";
import { rankMultiset, unrankMultiset } from "../multisetRank.js";

export function encodeMultisetRank(sorted: number[]): string {
  const n = sorted.length;
  const rank = rankMultiset(sorted);
  const rankBytes = bigintToBytes(rank);
  const payload = new Uint8Array(2 + rankBytes.length);
  payload[0] = (n >> 8) & 0xff;
  payload[1] = n & 0xff;
  payload.set(rankBytes, 2);
  return FormatId.MULTISET_RANK + bytesToAscii(payload);
}

export function decodeMultisetRankFromAscii(rest: string): number[] {
  const payload = asciiToBytes(rest);
  const n = (payload[0]! << 8) | payload[1]!;
  const rank = bytesToBigint(payload.subarray(2));
  return unrankMultiset(n, rank);
}
