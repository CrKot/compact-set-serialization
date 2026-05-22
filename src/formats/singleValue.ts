import { readUint16LE, writeUint16LE } from "../bytes.js";
import { FormatId, MAX_VALUE, MIN_VALUE } from "../constants.js";
import { asciiToBytes, bytesToAscii } from "../asciiCodec.js";
import { countNonZero } from "../bag.js";

/**
 * Кодирует bag, состоящий из одного повторяющегося значения.
 *
 * @param frequencies Частоты значений `1..300`.
 * @param itemCount Общее количество элементов.
 * @returns ASCII-строка формата или `null`, если значений больше одного.
 */
export function tryEncodeSingleValue(
  frequencies: Uint16Array,
  itemCount: number,
): string | null {
  if (countNonZero(frequencies) !== 1) return null;
  let value = MIN_VALUE;
  for (let candidateValue = MIN_VALUE; candidateValue <= MAX_VALUE; candidateValue++) {
    if (frequencies[candidateValue]! > 0) {
      value = candidateValue;
      break;
    }
  }
  const buffer = new Uint8Array(4);
  writeUint16LE(buffer, 0, value);
  writeUint16LE(buffer, 2, itemCount);
  return FormatId.SINGLE_VALUE + bytesToAscii(buffer);
}

/**
 * Декодирует формат одного повторяющегося значения.
 *
 * @param rest Строка без символа `SINGLE_VALUE`.
 * @returns Массив из `n` одинаковых значений.
 */
export function decodeSingleValueFromAscii(rest: string): number[] {
  const buffer = asciiToBytes(rest);
  const value = readUint16LE(buffer, 0);
  const itemCount = readUint16LE(buffer, 2);
  return Array.from({ length: itemCount }, () => value);
}
