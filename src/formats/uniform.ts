import { readUint16LE, writeUint16LE } from "../bytes.js";
import { DOMAIN_SIZE, FormatId, MAX_VALUE, MIN_VALUE } from "../constants.js";
import { asciiToBytes, bytesToAscii } from "../asciiCodec.js";
import { countNonZero } from "../bag.js";

/**
 * Кодирует случай, где все значения домена присутствуют с одинаковой кратностью.
 *
 * @param frequencies Частоты значений `1..300`.
 * @param itemCount Общее количество элементов.
 * @returns ASCII-строка формата или `null`, если условие uniform не выполнено.
 */
export function tryEncodeUniform(
  frequencies: Uint16Array,
  itemCount: number,
): string | null {
  const nonZeroCount = countNonZero(frequencies);
  if (nonZeroCount !== DOMAIN_SIZE) return null;
  const uniformCount = frequencies[MIN_VALUE];
  if (uniformCount === undefined || uniformCount * DOMAIN_SIZE !== itemCount) {
    return null;
  }
  for (let value = MIN_VALUE + 1; value <= MAX_VALUE; value++) {
    if (frequencies[value] !== uniformCount) return null;
  }
  const buffer = new Uint8Array(2);
  writeUint16LE(buffer, 0, uniformCount);
  return FormatId.UNIFORM_COUNT + bytesToAscii(buffer);
}

/**
 * Декодирует uniform-count формат.
 *
 * @param rest Строка без символа `UNIFORM_COUNT`.
 * @returns Отсортированный bag, где каждое значение `1..300` повторено одинаково.
 */
export function decodeUniformFromAscii(rest: string): number[] {
  const buffer = asciiToBytes(rest);
  const uniformCount = readUint16LE(buffer, 0);
  const output: number[] = [];
  for (let value = MIN_VALUE; value <= MAX_VALUE; value++) {
    for (
      let occurrenceIndex = 0;
      occurrenceIndex < uniformCount;
      occurrenceIndex++
    ) {
      output.push(value);
    }
  }
  return output;
}
