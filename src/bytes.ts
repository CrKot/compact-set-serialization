/**
 * Записывает 16-битное беззнаковое число в little-endian порядке.
 *
 * @param buffer Буфер назначения.
 * @param offset Позиция первого байта.
 * @param value Значение в диапазоне `0..65535`.
 */
export function writeUint16LE(
  buffer: Uint8Array,
  offset: number,
  value: number,
): void {
  buffer[offset] = value & 0xff;
  buffer[offset + 1] = (value >> 8) & 0xff;
}

/**
 * Читает 16-битное беззнаковое число в little-endian порядке.
 *
 * @param buffer Буфер-источник.
 * @param offset Позиция первого байта.
 * @returns Прочитанное число.
 */
export function readUint16LE(buffer: Uint8Array, offset: number): number {
  return buffer[offset]! | (buffer[offset + 1]! << 8);
}

/**
 * Преобразует `bigint` в минимальное big-endian представление байтами.
 *
 * @param value Неотрицательное число для кодирования.
 * @returns Байты числа; для нуля возвращается один нулевой байт.
 */
export function bigintToBytes(value: bigint): Uint8Array {
  if (value === 0n) return new Uint8Array([0]);
  const bytes: number[] = [];
  let remainingValue = value;
  while (remainingValue > 0n) {
    bytes.push(Number(remainingValue & 0xffn));
    remainingValue >>= 8n;
  }
  return new Uint8Array(bytes.reverse());
}

/**
 * Преобразует big-endian байты обратно в `bigint`.
 *
 * @param bytes Байтовое представление числа.
 * @returns Восстановленное значение.
 */
export function bytesToBigint(bytes: Uint8Array): bigint {
  let value = 0n;
  for (const byte of bytes) value = (value << 8n) + BigInt(byte);
  return value;
}

/**
 * Кодирует небольшое число в 1-2 байта varint-схемы.
 *
 * @param value Значение счётчика `0..1000`.
 * @returns Массив байт varint.
 * @throws Error если значение выходит за поддерживаемый диапазон.
 */
export function writeVarint(value: number): number[] {
  if (value < 0 || value > 1000)
    throw new Error(`varint out of range: ${value}`);
  if (value < 128) return [value];
  return [0x80 | (value & 0x7f), value >> 7];
}

/**
 * Читает varint-счётчик из буфера.
 *
 * @param buffer Буфер-источник.
 * @param offset Позиция первого байта varint.
 * @returns Значение и позиция следующего непрочитанного байта.
 */
export function readVarint(
  buffer: Uint8Array,
  offset: number,
): { value: number; next: number } {
  let value = buffer[offset]!;
  if (value < 128) return { value, next: offset + 1 };
  const highBits = buffer[offset + 1]!;
  value = (value & 0x7f) | (highBits << 7);
  return { value, next: offset + 2 };
}
