const MAX_N = 1305;

const binom: bigint[][] = [];

/**
 * Гарантирует, что строка треугольника Паскаля для заданного размера построена.
 *
 * @param rowIndex Индекс строки биномиальной таблицы.
 * @throws Error если индекс выходит за предвычисляемый диапазон.
 */
function ensureRow(rowIndex: number): void {
  if (rowIndex < 0 || rowIndex >= MAX_N)
    throw new Error(`n out of range: ${rowIndex}`);
  if (binom[rowIndex] !== undefined) return;
  if (rowIndex === 0) {
    binom[0] = [1n];
    return;
  }
  ensureRow(rowIndex - 1);
  const previousRow = binom[rowIndex - 1]!;
  const row: bigint[] = [1n];
  for (let columnIndex = 1; columnIndex <= rowIndex; columnIndex++) {
    row[columnIndex] =
      (previousRow[columnIndex] ?? 0n) + (previousRow[columnIndex - 1] ?? 0n);
  }
  binom[rowIndex] = row;
}

/**
 * Возвращает биномиальный коэффициент C(rowIndex, chooseCount).
 *
 * @param rowIndex Верхний аргумент биномиального коэффициента.
 * @param chooseCount Нижний аргумент биномиального коэффициента.
 * @returns Значение коэффициента как `bigint`; невозможные сочетания дают `0n`.
 */
export function binomialCoefficient(
  rowIndex: number,
  chooseCount: number,
): bigint {
  if (chooseCount < 0 || chooseCount > rowIndex || rowIndex < 0) return 0n;
  if (rowIndex >= MAX_N)
    throw new Error(`n too large for binomial table: ${rowIndex}`);
  ensureRow(rowIndex);
  return binom[rowIndex]![chooseCount] ?? 0n;
}

/**
 * Считает количество возможных мультимножеств для заданной длины и размера домена.
 *
 * @param itemCount Количество элементов в bag.
 * @param domainSize Количество допустимых значений.
 * @returns Верхняя граница rank-пространства.
 */
export function maxMultisetRank(
  itemCount: number,
  domainSize: number = 300,
): bigint {
  return binomialCoefficient(itemCount + domainSize - 1, itemCount);
}
