// 64 printable ASCII chars — standard base64 alphabet
const ALPHABET =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
const DECODE = new Int16Array(128).fill(-1);
for (let alphabetIndex = 0; alphabetIndex < ALPHABET.length; alphabetIndex++) {
  DECODE[ALPHABET.charCodeAt(alphabetIndex)] = alphabetIndex;
}

/**
 * Кодирует байты в печатную ASCII-строку с base64-подобным алфавитом.
 *
 * @param bytes Исходный бинарный payload.
 * @returns ASCII-строка, пригодная для включения после символа формата.
 */
export function bytesToAscii(bytes: Uint8Array): string {
  if (bytes.length === 0) return "";
  let encoded = "";
  let byteIndex = 0;
  while (byteIndex < bytes.length) {
    const firstByte = bytes[byteIndex++] ?? 0;
    const secondByte = bytes[byteIndex++] ?? 0;
    const thirdByte = bytes[byteIndex++] ?? 0;
    const packedBlock = (firstByte << 16) | (secondByte << 8) | thirdByte;
    const paddingCount = byteIndex - bytes.length;
    encoded += ALPHABET[(packedBlock >> 18) & 63];
    encoded += ALPHABET[(packedBlock >> 12) & 63];
    encoded += paddingCount >= 2 ? "=" : ALPHABET[(packedBlock >> 6) & 63];
    encoded += paddingCount >= 1 ? "=" : ALPHABET[packedBlock & 63];
  }
  return encoded;
}

/**
 * Декодирует строку, созданную {@link bytesToAscii}, обратно в байты.
 *
 * @param encoded ASCII-строка без символа формата.
 * @returns Восстановленный бинарный payload.
 * @throws Error если строка содержит non-ASCII или символ вне алфавита.
 */
export function asciiToBytes(encoded: string): Uint8Array {
  const cleanEncoded = encoded.replace(/=+$/, "");
  if (cleanEncoded.length === 0) return new Uint8Array(0);
  const byteLength = Math.floor((cleanEncoded.length * 3) / 4);
  const bytes = new Uint8Array(byteLength);
  let outputIndex = 0;
  let bitBuffer = 0;
  let bufferedBits = 0;
  for (const character of cleanEncoded) {
    const code = character.charCodeAt(0);
    if (code > 127) throw new Error(`Non-ASCII character: ${character}`);
    const decodedValue = DECODE[code];
    if (decodedValue < 0)
      throw new Error(`Invalid base64 character: ${character}`);
    bitBuffer = (bitBuffer << 6) | decodedValue;
    bufferedBits += 6;
    if (bufferedBits >= 8) {
      bufferedBits -= 8;
      bytes[outputIndex++] = (bitBuffer >> bufferedBits) & 0xff;
    }
  }
  return outputIndex === byteLength ? bytes : bytes.subarray(0, outputIndex);
}

/**
 * Проверяет, что строка состоит только из ASCII-символов.
 *
 * @param value Проверяемая строка.
 * @returns `true`, если все коды символов не больше 127.
 */
export function isAsciiOnly(value: string): boolean {
  for (let charIndex = 0; charIndex < value.length; charIndex++) {
    if (value.charCodeAt(charIndex) > 127) return false;
  }
  return true;
}
