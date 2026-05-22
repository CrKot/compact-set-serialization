import { rankSubset, unrankSubset } from "./combinatorics.js";
import { DOMAIN_SIZE } from "./constants.js";

/**
 * Переводит отсортированный bag в строго возрастающую комбинацию.
 *
 * @param sorted Отсортированный bag с возможными повторами.
 * @returns Комбинация без повторов для combinadic rank.
 */
function multisetToCombination(sorted: number[]): number[] {
  return sorted.map((value, itemIndex) => value + itemIndex);
}

/**
 * Переводит строго возрастающую комбинацию обратно в отсортированный bag.
 *
 * @param combination Комбинация, полученная из мультимножества.
 * @returns Отсортированный bag с восстановленными повторами.
 */
function combinationToMultiset(combination: number[]): number[] {
  return combination.map((value, itemIndex) => value - itemIndex);
}

/**
 * Вычисляет rank отсортированного мультимножества через stars-and-bars преобразование.
 *
 * @param sorted Отсортированный bag.
 * @param domainSize Размер домена значений.
 * @returns Rank мультимножества как `bigint`.
 */
export function rankMultiset(
  sorted: number[],
  domainSize: number = DOMAIN_SIZE,
): bigint {
  const itemCount = sorted.length;
  const combination = multisetToCombination(sorted);
  return rankSubset(combination, domainSize + itemCount - 1);
}

/**
 * Восстанавливает отсортированный bag по rank мультимножества.
 *
 * @param itemCount Количество элементов в исходном bag.
 * @param rank Rank, полученный из {@link rankMultiset}.
 * @param domainSize Размер домена значений.
 * @returns Отсортированный bag.
 */
export function unrankMultiset(
  itemCount: number,
  rank: bigint,
  domainSize: number = DOMAIN_SIZE,
): number[] {
  const combination = unrankSubset(
    itemCount,
    rank,
    domainSize + itemCount - 1,
  );
  return combinationToMultiset(combination);
}
