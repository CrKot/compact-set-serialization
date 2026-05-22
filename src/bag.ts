import { MAX_VALUE, MIN_VALUE } from "./constants.js";

/**
 * Возвращает канонический порядок bag: числа отсортированы по возрастанию.
 *
 * @param numbers Исходный массив чисел.
 * @returns Новый отсортированный массив без изменения исходного.
 */
export function canonicalize(numbers: number[]): number[] {
  return [...numbers].sort((leftValue, rightValue) => leftValue - rightValue);
}

/**
 * Строит частотный вектор по значениям `1..300`.
 *
 * @param numbers Массив чисел из домена.
 * @returns Uint16Array, где индекс равен значению числа.
 */
export function buildFreq(numbers: number[]): Uint16Array {
  const frequencies = new Uint16Array(MAX_VALUE + 1);
  for (const value of numbers) frequencies[value]++;
  return frequencies;
}

/**
 * Разворачивает частотный вектор обратно в отсортированный массив.
 *
 * @param frequencies Частоты по индексам значений.
 * @returns Отсортированный массив с сохранёнными кратностями.
 */
export function expandFromFreq(frequencies: Uint16Array): number[] {
  const output: number[] = [];
  for (let value = MIN_VALUE; value <= MAX_VALUE; value++) {
    for (
      let occurrenceIndex = 0;
      occurrenceIndex < frequencies[value]!;
      occurrenceIndex++
    ) {
      output.push(value);
    }
  }
  return output;
}

/**
 * Сравнивает два массива как bag, игнорируя порядок и сохраняя кратности.
 *
 * @param leftNumbers Первый массив.
 * @param rightNumbers Второй массив.
 * @returns `true`, если частоты всех значений совпадают.
 */
export function sameBag(leftNumbers: number[], rightNumbers: number[]): boolean {
  if (leftNumbers.length !== rightNumbers.length) return false;
  const leftFrequencies = buildFreq(leftNumbers);
  const rightFrequencies = buildFreq(rightNumbers);
  for (let value = MIN_VALUE; value <= MAX_VALUE; value++) {
    if (leftFrequencies[value] !== rightFrequencies[value]) return false;
  }
  return true;
}

/**
 * Считает количество значений с ненулевой частотой.
 *
 * @param frequencies Частотный вектор.
 * @returns Количество различных значений в bag.
 */
export function countNonZero(frequencies: Uint16Array): number {
  let nonZeroCount = 0;
  for (let value = MIN_VALUE; value <= MAX_VALUE; value++) {
    if (frequencies[value] > 0) nonZeroCount++;
  }
  return nonZeroCount;
}

/**
 * Проверяет, что каждое присутствующее значение встречается не более одного раза.
 *
 * @param frequencies Частотный вектор.
 * @param totalCount Общее число элементов.
 * @returns `true`, если bag является множеством без повторов.
 */
export function isAllUnique(
  frequencies: Uint16Array,
  totalCount: number,
): boolean {
  if (totalCount === 0) return true;
  for (let value = MIN_VALUE; value <= MAX_VALUE; value++) {
    if (frequencies[value] > 1) return false;
  }
  return true;
}
