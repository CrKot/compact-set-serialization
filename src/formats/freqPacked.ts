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

/**
 * Упаковывает полный частотный вектор в 10 бит на значение.
 *
 * @param frequencies Частоты значений `1..300`.
 * @returns Dense payload фиксированной длины.
 */
function packDense(frequencies: Uint16Array): Uint8Array {
  const output = new Uint8Array(DENSE_BYTES);
  let bitPosition = 0;
  for (let value = MIN_VALUE; value <= MAX_VALUE; value++) {
    let count = frequencies[value]!;
    for (let bitIndex = 0; bitIndex < BITS_PER_COUNT; bitIndex++) {
      if (count & 1) {
        const byteIndex = bitPosition >> 3;
        const bitOffset = bitPosition & 7;
        output[byteIndex]! |= 1 << bitOffset;
      }
      count >>= 1;
      bitPosition++;
    }
  }
  return output;
}

/**
 * Распаковывает dense payload обратно в частотный вектор.
 *
 * @param payload Dense payload формата `FREQ_PACKED`.
 * @returns Частоты значений `1..300`.
 */
function unpackDense(payload: Uint8Array): Uint16Array {
  const frequencies = new Uint16Array(MAX_VALUE + 1);
  let bitPosition = 0;
  for (let value = MIN_VALUE; value <= MAX_VALUE; value++) {
    let count = 0;
    for (let bitIndex = 0; bitIndex < BITS_PER_COUNT; bitIndex++) {
      const byteIndex = bitPosition >> 3;
      const bitOffset = bitPosition & 7;
      if (payload[byteIndex]! & (1 << bitOffset)) count |= 1 << bitIndex;
      bitPosition++;
    }
    frequencies[value] = count;
  }
  return frequencies;
}

/**
 * Упаковывает только ненулевые частоты как пары значение-счётчик.
 *
 * @param frequencies Частоты значений `1..300`.
 * @param itemCount Общее количество элементов.
 * @returns Sparse payload переменной длины.
 */
function packSparse(frequencies: Uint16Array, itemCount: number): Uint8Array {
  const pairs: { value: number; count: number }[] = [];
  for (let value = MIN_VALUE; value <= MAX_VALUE; value++) {
    if (frequencies[value]! > 0) {
      pairs.push({ value, count: frequencies[value]! });
    }
  }
  const chunks: number[] = [
    itemCount & 0xff,
    (itemCount >> 8) & 0xff,
    pairs.length & 0xff,
    (pairs.length >> 8) & 0xff,
  ];
  for (const { value, count } of pairs) {
    chunks.push(value & 0xff, (value >> 8) & 0xff);
    chunks.push(...writeVarint(count));
  }
  return new Uint8Array(chunks);
}

/**
 * Распаковывает sparse payload и проверяет контрольную сумму элементов.
 *
 * @param payload Sparse payload формата `FREQ_PACKED`.
 * @returns Частоты значений `1..300`.
 * @throws Error если сумма частот не совпала с записанным количеством.
 */
function unpackSparse(payload: Uint8Array): Uint16Array {
  const itemCount = readUint16LE(payload, 0);
  const pairCount = readUint16LE(payload, 2);
  const frequencies = new Uint16Array(MAX_VALUE + 1);
  let offset = 4;
  for (let pairIndex = 0; pairIndex < pairCount; pairIndex++) {
    const value = payload[offset]! | (payload[offset + 1]! << 8);
    offset += 2;
    const { value: count, next } = readVarint(payload, offset);
    offset = next;
    frequencies[value] = count;
  }
  let sum = 0;
  for (let value = MIN_VALUE; value <= MAX_VALUE; value++) {
    sum += frequencies[value]!;
  }
  if (sum !== itemCount)
    throw new Error(`Sparse freq sum ${sum} != n ${itemCount}`);
  return frequencies;
}

/**
 * Кодирует bag через частотный формат, выбирая sparse или dense payload.
 *
 * @param frequencies Частоты значений `1..300`.
 * @param itemCount Общее количество элементов.
 * @returns ASCII-строка с префиксом формата.
 */
export function encodeFreqPacked(
  frequencies: Uint16Array,
  itemCount: number,
): string {
  const nonZeroCount = countNonZero(frequencies);
  const dense = packDense(frequencies);
  const sparse = packSparse(frequencies, itemCount);
  const useDense = nonZeroCount >= 150 || itemCount >= 400;
  const payload = useDense ? dense : sparse;
  const flag = useDense ? 1 : 0;
  const wrapped = new Uint8Array(1 + payload.length);
  wrapped[0] = flag;
  wrapped.set(payload, 1);
  return FormatId.FREQ_PACKED + bytesToAscii(wrapped);
}

/**
 * Декодирует ASCII-представление частотного формата.
 *
 * @param rest Строка без символа `FREQ_PACKED`.
 * @returns Отсортированный bag.
 */
export function decodeFreqPackedFromAscii(rest: string): number[] {
  const wrapped = asciiToBytes(rest);
  const flag = wrapped[0]!;
  const payload = wrapped.subarray(1);
  const frequencies = flag === 1 ? unpackDense(payload) : unpackSparse(payload);
  return expandFromFreq(frequencies);
}
