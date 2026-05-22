import { bytesToBigint, bigintToBytes } from "../bytes.js";
import { FormatId } from "../constants.js";
import { asciiToBytes, bytesToAscii } from "../asciiCodec.js";
import { rankMultiset, unrankMultiset } from "../multisetRank.js";

/**
 * Кодирует отсортированный bag через rank мультимножества.
 *
 * @param sorted Отсортированный массив с возможными повторами.
 * @returns ASCII-строка с префиксом формата.
 */
export function encodeMultisetRank(sorted: number[]): string {
  const itemCount = sorted.length;
  const rank = rankMultiset(sorted);
  const rankBytes = bigintToBytes(rank);
  const payload = new Uint8Array(2 + rankBytes.length);
  payload[0] = (itemCount >> 8) & 0xff;
  payload[1] = itemCount & 0xff;
  payload.set(rankBytes, 2);
  return FormatId.MULTISET_RANK + bytesToAscii(payload);
}

/**
 * Декодирует ASCII-представление rank-формата мультимножества.
 *
 * @param rest Строка без символа `MULTISET_RANK`.
 * @returns Отсортированный bag.
 */
export function decodeMultisetRankFromAscii(rest: string): number[] {
  const payload = asciiToBytes(rest);
  const itemCount = (payload[0]! << 8) | payload[1]!;
  const rank = bytesToBigint(payload.subarray(2));
  return unrankMultiset(itemCount, rank);
}
