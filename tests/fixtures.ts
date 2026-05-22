export type FixtureCase = {
  label: string;
  input: number[];
  strict: boolean;
};

export function mulberry32(seed: number): () => number {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomBag(n: number, seed: number): number[] {
  const rnd = mulberry32(seed);
  return Array.from({ length: n }, () => 1 + Math.floor(rnd() * 300));
}

export function buildTriple900(): number[] {
  const out: number[] = [];
  for (let v = 1; v <= 300; v++) for (let i = 0; i < 3; i++) out.push(v);
  return out;
}

export function buildAllFromRange(
  n: number,
  lo: number,
  hi: number,
  seed: number,
): number[] {
  const rnd = mulberry32(seed);
  return Array.from(
    { length: n },
    () => lo + Math.floor(rnd() * (hi - lo + 1)),
  );
}

export const FIXTURES: FixtureCase[] = [
  { label: "short-5-same", input: [300, 300, 300, 300, 300], strict: true },
  { label: "short-5-min", input: [1, 1, 1, 1, 1], strict: false },
  { label: "short-5-mix", input: [1, 10, 100, 50, 300], strict: false },
  { label: "short-5-asc", input: [1, 2, 3, 4, 5], strict: false },
  { label: "rand-50", input: randomBag(50, 42), strict: true },
  { label: "rand-100", input: randomBag(100, 42), strict: true },
  { label: "rand-500", input: randomBag(500, 42), strict: true },
  { label: "rand-1000", input: randomBag(1000, 42), strict: true },
  { label: "edge-1digit", input: buildAllFromRange(50, 1, 9, 7), strict: true },
  {
    label: "edge-2digit",
    input: buildAllFromRange(100, 10, 99, 7),
    strict: true,
  },
  {
    label: "edge-3digit",
    input: buildAllFromRange(100, 100, 300, 7),
    strict: true,
  },
  {
    label: "edge-all-1digit-max",
    input: buildAllFromRange(1000, 1, 9, 11),
    strict: true,
  },
  {
    label: "edge-all-3digit-max",
    input: buildAllFromRange(1000, 100, 300, 11),
    strict: true,
  },
  { label: "edge-triple-900", input: buildTriple900(), strict: true },
];
