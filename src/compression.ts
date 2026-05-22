/**
 * Определяет, должен ли вход проходить строгий порог сжатия 2x.
 *
 * @param naiveLengthValue Длина эталонной CSV-сериализации.
 * @param itemCount Количество элементов в bag.
 * @returns `true`, если для кейса нужно требовать `compact <= floor(naive / 2)`.
 */
export function mustMeetStrictRatio(
  naiveLengthValue: number,
  itemCount: number,
): boolean {
  return itemCount >= 50 || naiveLengthValue >= 20;
}

/**
 * Проверяет выполнение строгого порога сжатия там, где он применим.
 *
 * @param naiveLengthValue Длина эталонной сериализации.
 * @param compactLength Длина компактной сериализации.
 * @param itemCount Количество элементов в bag.
 * @throws Error если strict-кейс не укладывается в 2x.
 */
export function assertCompression(
  naiveLengthValue: number,
  compactLen: number,
  itemCount: number,
): void {
  if (!mustMeetStrictRatio(naiveLengthValue, itemCount)) return;
  const limit = Math.floor(naiveLengthValue / 2);
  if (compactLen > limit) {
    throw new Error(
      `Compression failed: compact=${compactLen} naive=${naiveLengthValue} limit=${limit} n=${itemCount}`,
    );
  }
}

/**
 * Вычисляет коэффициент сжатия как отношение эталонной длины к компактной.
 *
 * @param naiveLengthValue Длина эталонной сериализации.
 * @param compactLen Длина компактной сериализации.
 * @returns Значение ratio; при нулевой компактной длине возвращает `Infinity`.
 */
export function compressionRatio(
  naiveLengthValue: number,
  compactLen: number,
): number {
  if (compactLen === 0) return Infinity;
  return naiveLengthValue / compactLen;
}
