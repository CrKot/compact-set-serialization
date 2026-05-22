import { bytesToBigint, bigintToBytes } from "../bytes.js";
import { rankSubset, unrankSubset } from "../combinatorics.js";
import { DOMAIN_SIZE, FormatId } from "../constants.js";
import { asciiToBytes, bytesToAscii } from "../asciiCodec.js";
import { isAllUnique } from "../bag.js";

/**
 * Кодирует уникальный отсортированный набор через combinadic rank.
 *
 * @param sorted Отсортированный массив значений.
 * @param frequencies Частоты значений для проверки уникальности.
 * @returns ASCII-строка формата или `null`, если есть повторы.
 */
export function tryEncodeCombinatorial(
  sorted: number[],
  frequencies: Uint16Array,
): string | null {
  const itemCount = sorted.length;
  if (!isAllUnique(frequencies, itemCount)) return null;
  const rank = rankSubset(sorted, DOMAIN_SIZE);
  const payload = bigintToBytes(rank);
  const lengthPrefixedPayload = new Uint8Array(2 + payload.length);
  lengthPrefixedPayload[0] = (itemCount >> 8) & 0xff;
  lengthPrefixedPayload[1] = itemCount & 0xff;
  lengthPrefixedPayload.set(payload, 2);
  return FormatId.COMBINATORIAL + bytesToAscii(lengthPrefixedPayload);
}

/**
 * Декодирует бинарный payload combinatorial-формата.
 *
 * @param payload Payload без символа формата.
 * @returns Отсортированное уникальное подмножество.
 */
export function decodeCombinatorial(payload: Uint8Array): number[] {
  const itemCount = (payload[0]! << 8) | payload[1]!;
  const rank = bytesToBigint(payload.subarray(2));
  return unrankSubset(itemCount, rank, DOMAIN_SIZE);
}

/**
 * Декодирует ASCII-представление combinatorial-формата.
 *
 * @param rest Строка без символа `COMBINATORIAL`.
 * @returns Отсортированное уникальное подмножество.
 */
export function decodeCombinatorialFromAscii(rest: string): number[] {
  return decodeCombinatorial(asciiToBytes(rest));
}
