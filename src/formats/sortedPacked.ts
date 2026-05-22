import { readUint16LE, writeUint16LE } from "../bytes.js";
import { FormatId } from "../constants.js";
import { asciiToBytes, bytesToAscii } from "../asciiCodec.js";

const VALUE_BITS = 9; // 300 < 2^9

/**
 * Кодирует отсортированный bag напрямую, используя 9 бит на значение.
 *
 * @param sorted Отсортированный массив значений.
 * @returns ASCII-строка с префиксом формата.
 */
export function encodeSortedPacked(sorted: number[]): string {
  const itemCount = sorted.length;
  const byteLength = 2 + Math.ceil((itemCount * VALUE_BITS) / 8);
  const buffer = new Uint8Array(byteLength);
  writeUint16LE(buffer, 0, itemCount);
  let bitPosition = 0;
  for (const value of sorted) {
    for (let bitIndex = 0; bitIndex < VALUE_BITS; bitIndex++) {
      if (value & (1 << bitIndex)) {
        const byteIndex = 2 + (bitPosition >> 3);
        const bitOffset = bitPosition & 7;
        buffer[byteIndex]! |= 1 << bitOffset;
      }
      bitPosition++;
    }
  }
  return FormatId.SORTED_PACKED + bytesToAscii(buffer);
}

/**
 * Декодирует direct 9-bit представление отсортированного bag.
 *
 * @param rest Строка без символа `SORTED_PACKED`.
 * @returns Отсортированный массив значений.
 */
export function decodeSortedPackedFromAscii(rest: string): number[] {
  const buffer = asciiToBytes(rest);
  const itemCount = readUint16LE(buffer, 0);
  const output: number[] = [];
  let bitPosition = 0;
  for (let itemIndex = 0; itemIndex < itemCount; itemIndex++) {
    let value = 0;
    for (let bitIndex = 0; bitIndex < VALUE_BITS; bitIndex++) {
      const byteIndex = 2 + (bitPosition >> 3);
      const bitOffset = bitPosition & 7;
      if (buffer[byteIndex]! & (1 << bitOffset)) value |= 1 << bitIndex;
      bitPosition++;
    }
    output.push(value);
  }
  return output;
}
