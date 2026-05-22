import { MAX_N, MAX_VALUE, MIN_N, MIN_VALUE } from "./constants.js";

/**
 * Проверяет входной массив на ограничения задачи.
 *
 * @param numbers Массив для сериализации.
 * @throws Error если длина или значение элемента выходят за допустимые границы.
 */
export function validateInput(numbers: number[]): void {
  if (
    !Number.isInteger(numbers.length) ||
    numbers.length < MIN_N ||
    numbers.length > MAX_N
  ) {
    throw new Error(
      `Invalid length: ${numbers.length}, expected ${MIN_N}..${MAX_N}`,
    );
  }
  for (let itemIndex = 0; itemIndex < numbers.length; itemIndex++) {
    const value = numbers[itemIndex];
    if (!Number.isInteger(value) || value < MIN_VALUE || value > MAX_VALUE) {
      throw new Error(
        `Invalid value at index ${itemIndex}: ${value}, expected ${MIN_VALUE}..${MAX_VALUE}`,
      );
    }
  }
}
