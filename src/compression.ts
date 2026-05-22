export function mustMeetStrictRatio(naiveLen: number, n: number): boolean {
  return n >= 50 || naiveLen >= 20;
}

export function assertCompression(
  naiveLen: number,
  compactLen: number,
  n: number,
): void {
  if (!mustMeetStrictRatio(naiveLen, n)) return;
  const limit = Math.floor(naiveLen / 2);
  if (compactLen > limit) {
    throw new Error(
      `Compression failed: compact=${compactLen} naive=${naiveLen} limit=${limit} n=${n}`,
    );
  }
}

export function compressionRatio(naiveLen: number, compactLen: number): number {
  if (compactLen === 0) return Infinity;
  return naiveLen / compactLen;
}
