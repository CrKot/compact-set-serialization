import { sameBag } from "../bag.js";
import { compressionRatio } from "../compression.js";
import { naiveSerialize } from "../naive.js";
import { deserialize, serialize } from "../serialize.js";

/**
 * Печатает справку по CLI для ручной проверки одного массива.
 */
function printUsage(): void {
  console.log("Usage:");
  console.log("  npm run check -- \"[1,10,100,50,300]\"");
  console.log("  npm run check -- 1,10,100,50,300");
}

/**
 * Преобразует аргументы командной строки в один исходный текст массива.
 *
 * @param args Аргументы после имени скрипта.
 * @returns Строка с JSON-массивом или CSV-списком.
 * @throws Error если пользователь не передал массив.
 */
function readInputText(args: string[]): string {
  const inputText = args.join(" ").trim();
  if (inputText.length === 0) {
    throw new Error("Input array is required");
  }
  return inputText;
}

/**
 * Парсит JSON-массив или CSV-строку чисел.
 *
 * @param inputText Пользовательский ввод.
 * @returns Массив чисел для сериализации.
 * @throws Error если ввод не является массивом целых чисел.
 */
function parseNumbers(inputText: string): number[] {
  const parsedValue = inputText.startsWith("[")
    ? JSON.parse(inputText)
    : inputText.split(",").map((part) => Number(part.trim()));

  if (!Array.isArray(parsedValue)) {
    throw new Error("Input must be a JSON array or comma-separated list");
  }

  return parsedValue.map((value, valueIndex) => {
    if (typeof value !== "number" || !Number.isInteger(value)) {
      throw new Error(`Invalid number at index ${valueIndex}: ${value}`);
    }
    return value;
  });
}

/**
 * Форматирует результат ручной проверки массива для терминала.
 *
 * @param input Исходный массив пользователя.
 * @returns Многострочный отчёт о сериализации и round-trip.
 */
function buildCheckOutput(input: number[]): string {
  const naive = naiveSerialize(input);
  const compact = serialize(input);
  const restored = deserialize(compact);
  const ratio = compressionRatio(naive.length, compact.length);

  return [
    `input: ${JSON.stringify(input)}`,
    `naive: ${naive}`,
    `compact: ${compact}`,
    `restored: ${JSON.stringify(restored)}`,
    `sameBag: ${sameBag(input, restored)}`,
    `naiveLen: ${naive.length}`,
    `compactLen: ${compact.length}`,
    `ratio: ${ratio.toFixed(2)}`,
  ].join("\n");
}

/**
 * Запускает CLI для проверки одного пользовательского массива.
 *
 * @param args Аргументы командной строки после имени скрипта.
 */
function main(args: string[]): void {
  try {
    const inputText = readInputText(args);
    const input = parseNumbers(inputText);
    console.log(buildCheckOutput(input));
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    printUsage();
    process.exitCode = 1;
  }
}

main(process.argv.slice(2));
