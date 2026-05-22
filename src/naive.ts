import { canonicalize } from "./bag.js";

/**
 * Сериализует bag эталонным способом: сортировка и числа через запятую.
 *
 * @param numbers Исходный массив чисел.
 * @returns Каноническая CSV-строка.
 */
export function naiveSerialize(numbers: number[]): string {
  return canonicalize(numbers).join(",");
}

/**
 * Десериализует эталонную CSV-строку.
 *
 * @param serialized CSV-строка из десятичных чисел.
 * @returns Массив чисел в порядке строки.
 */
export function naiveDeserialize(serialized: string): number[] {
  if (serialized.length === 0) return [];
  return serialized.split(",").map((token) => parseInt(token, 10));
}

/**
 * Считает длину эталонной сериализации.
 *
 * @param numbers Исходный массив чисел.
 * @returns Длина строки `naiveSerialize(numbers)`.
 */
export function naiveLength(numbers: number[]): number {
  return naiveSerialize(numbers).length;
}
