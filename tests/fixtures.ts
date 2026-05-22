export type FixtureCase = {
  label: string;
  input: number[];
  strict: boolean;
};

/**
 * Создаёт детерминированный генератор псевдослучайных чисел Mulberry32.
 *
 * @param seed Начальное значение генератора.
 * @returns Функция, возвращающая число в диапазоне `[0, 1)`.
 */
export function mulberry32(seed: number): () => number {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let mixedValue = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    mixedValue =
      (mixedValue + Math.imul(mixedValue ^ (mixedValue >>> 7), 61 | mixedValue)) ^
      mixedValue;
    return ((mixedValue ^ (mixedValue >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Генерирует детерминированный случайный bag из значений `1..300`.
 *
 * @param itemCount Количество элементов.
 * @param seed Seed генератора.
 * @returns Массив случайных значений.
 */
export function randomBag(itemCount: number, seed: number): number[] {
  const random = mulberry32(seed);
  return Array.from({ length: itemCount }, () => 1 + Math.floor(random() * 300));
}

/**
 * Строит граничный кейс, где каждое значение `1..300` встречается три раза.
 *
 * @returns Массив длиной 900.
 */
export function buildTriple900(): number[] {
  const output: number[] = [];
  for (let value = 1; value <= 300; value++) {
    for (let occurrenceIndex = 0; occurrenceIndex < 3; occurrenceIndex++) {
      output.push(value);
    }
  }
  return output;
}

/**
 * Генерирует bag из заданного диапазона значений.
 *
 * @param itemCount Количество элементов.
 * @param lowerBound Нижняя граница диапазона.
 * @param upperBound Верхняя граница диапазона.
 * @param seed Seed генератора.
 * @returns Массив значений внутри диапазона.
 */
export function buildAllFromRange(
  itemCount: number,
  lowerBound: number,
  upperBound: number,
  seed: number,
): number[] {
  const random = mulberry32(seed);
  return Array.from(
    { length: itemCount },
    () => lowerBound + Math.floor(random() * (upperBound - lowerBound + 1)),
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
