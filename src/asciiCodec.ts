// 64 printable ASCII chars — standard base64 alphabet
const ALPHABET =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
const DECODE = new Int16Array(128).fill(-1);
for (let i = 0; i < ALPHABET.length; i++) DECODE[ALPHABET.charCodeAt(i)] = i;

export function bytesToAscii(bytes: Uint8Array): string {
  if (bytes.length === 0) return "";
  let out = "";
  let i = 0;
  while (i < bytes.length) {
    const b0 = bytes[i++] ?? 0;
    const b1 = bytes[i++] ?? 0;
    const b2 = bytes[i++] ?? 0;
    const n = (b0 << 16) | (b1 << 8) | b2;
    const pad = i - bytes.length;
    out += ALPHABET[(n >> 18) & 63];
    out += ALPHABET[(n >> 12) & 63];
    out += pad >= 2 ? "=" : ALPHABET[(n >> 6) & 63];
    out += pad >= 1 ? "=" : ALPHABET[n & 63];
  }
  return out;
}

export function asciiToBytes(s: string): Uint8Array {
  const clean = s.replace(/=+$/, "");
  if (clean.length === 0) return new Uint8Array(0);
  const byteLen = Math.floor((clean.length * 3) / 4);
  const out = new Uint8Array(byteLen);
  let oi = 0;
  let buf = 0;
  let bits = 0;
  for (const ch of clean) {
    const code = ch.charCodeAt(0);
    if (code > 127) throw new Error(`Non-ASCII character: ${ch}`);
    const v = DECODE[code];
    if (v < 0) throw new Error(`Invalid base64 character: ${ch}`);
    buf = (buf << 6) | v;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out[oi++] = (buf >> bits) & 0xff;
    }
  }
  return oi === byteLen ? out : out.subarray(0, oi);
}

export function isAsciiOnly(s: string): boolean {
  for (let i = 0; i < s.length; i++) {
    if (s.charCodeAt(i) > 127) return false;
  }
  return true;
}
