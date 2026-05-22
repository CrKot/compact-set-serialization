const MAX_N = 1305;

const binom: bigint[][] = [];

function ensureRow(n: number): void {
  if (n < 0 || n >= MAX_N) throw new Error(`n out of range: ${n}`);
  if (binom[n] !== undefined) return;
  if (n === 0) {
    binom[0] = [1n];
    return;
  }
  ensureRow(n - 1);
  const prev = binom[n - 1]!;
  const row: bigint[] = [1n];
  for (let k = 1; k <= n; k++) {
    row[k] = (prev[k] ?? 0n) + (prev[k - 1] ?? 0n);
  }
  binom[n] = row;
}

export function C(n: number, k: number): bigint {
  if (k < 0 || k > n || n < 0) return 0n;
  if (n >= MAX_N) throw new Error(`n too large for binomial table: ${n}`);
  ensureRow(n);
  return binom[n]![k] ?? 0n;
}

export function maxMultisetRank(n: number, m: number = 300): bigint {
  return C(n + m - 1, n);
}
