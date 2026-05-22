export function writeUint16LE(
  buf: Uint8Array,
  offset: number,
  value: number,
): void {
  buf[offset] = value & 0xff;
  buf[offset + 1] = (value >> 8) & 0xff;
}

export function readUint16LE(buf: Uint8Array, offset: number): number {
  return buf[offset]! | (buf[offset + 1]! << 8);
}

export function bigintToBytes(value: bigint): Uint8Array {
  if (value === 0n) return new Uint8Array([0]);
  const bytes: number[] = [];
  let v = value;
  while (v > 0n) {
    bytes.push(Number(v & 0xffn));
    v >>= 8n;
  }
  return new Uint8Array(bytes.reverse());
}

export function bytesToBigint(bytes: Uint8Array): bigint {
  let v = 0n;
  for (const b of bytes) v = (v << 8n) + BigInt(b);
  return v;
}

export function writeVarint(value: number): number[] {
  if (value < 0 || value > 1000)
    throw new Error(`varint out of range: ${value}`);
  if (value < 128) return [value];
  return [0x80 | (value & 0x7f), value >> 7];
}

export function readVarint(
  buf: Uint8Array,
  offset: number,
): { value: number; next: number } {
  let value = buf[offset]!;
  if (value < 128) return { value, next: offset + 1 };
  const hi = buf[offset + 1]!;
  value = (value & 0x7f) | (hi << 7);
  return { value, next: offset + 2 };
}
