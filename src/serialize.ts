import { canonicalize, buildFreq } from "./bag.js";
import { assertCompression } from "./compression.js";
import { naiveLength } from "./naive.js";
import { validateInput } from "./validate.js";
import {
  tryEncodeCombinatorial,
  decodeCombinatorialFromAscii,
} from "./formats/combinatorial.js";
import {
  encodeFreqPacked,
  decodeFreqPackedFromAscii,
} from "./formats/freqPacked.js";
import { tryEncodeUniform, decodeUniformFromAscii } from "./formats/uniform.js";
import {
  tryEncodeSingleValue,
  decodeSingleValueFromAscii,
} from "./formats/singleValue.js";
import {
  encodeMultisetRank,
  decodeMultisetRankFromAscii,
} from "./formats/multisetRankFormat.js";
import {
  encodeSortedPacked,
  decodeSortedPackedFromAscii,
} from "./formats/sortedPacked.js";
import { FormatId } from "./constants.js";

/**
 * Собирает все применимые варианты компактного кодирования для одного bag.
 *
 * @param sorted Отсортированный вход.
 * @param frequencies Частоты значений.
 * @param itemCount Количество элементов.
 * @returns Непустой список кандидатов сериализации.
 */
function collectCandidates(
  sorted: number[],
  frequencies: Uint16Array,
  itemCount: number,
): string[] {
  const candidates: string[] = [];
  const uniform = tryEncodeUniform(frequencies, itemCount);
  if (uniform) candidates.push(uniform);
  const single = tryEncodeSingleValue(frequencies, itemCount);
  if (single) candidates.push(single);
  const combinatorial = tryEncodeCombinatorial(sorted, frequencies);
  if (combinatorial) candidates.push(combinatorial);
  candidates.push(encodeSortedPacked(sorted));
  candidates.push(encodeFreqPacked(frequencies, itemCount));
  // Multiset rank is linear bigint work; large inputs use freq dense/sparse.
  if (itemCount <= 200) {
    candidates.push(encodeMultisetRank(sorted));
  }
  return candidates;
}

/**
 * Сериализует bag чисел `1..300` в компактную ASCII-строку.
 *
 * @param numbers Исходный массив длиной `5..1000`.
 * @returns Самая короткая строка среди доступных доменных форматов.
 * @throws Error если вход не проходит ограничения или strict-сжатие нарушено.
 */
export function serialize(numbers: number[]): string {
  validateInput(numbers);
  const sorted = canonicalize(numbers);
  const frequencies = buildFreq(sorted);
  const itemCount = sorted.length;
  const naiveLengthValue = naiveLength(numbers);

  const candidates = collectCandidates(sorted, frequencies, itemCount);
  let best = candidates[0]!;
  for (const candidate of candidates) {
    if (candidate.length < best.length) best = candidate;
  }

  assertCompression(naiveLengthValue, best.length, itemCount);
  return best;
}

/**
 * Десериализует строку, созданную {@link serialize}, обратно в отсортированный bag.
 *
 * @param serialized Компактная ASCII-строка с символом формата.
 * @returns Отсортированный массив с исходными кратностями.
 * @throws Error если строка пустая или содержит неизвестный формат.
 */
export function deserialize(serialized: string): number[] {
  if (serialized.length === 0) throw new Error("Empty serialized string");
  const formatId = serialized[0]!;
  const payload = serialized.slice(1);
  switch (formatId) {
    case FormatId.FREQ_PACKED:
      return decodeFreqPackedFromAscii(payload);
    case FormatId.COMBINATORIAL:
      return decodeCombinatorialFromAscii(payload);
    case FormatId.UNIFORM_COUNT:
      return decodeUniformFromAscii(payload);
    case FormatId.MULTISET_RANK:
      return decodeMultisetRankFromAscii(payload);
    case FormatId.SINGLE_VALUE:
      return decodeSingleValueFromAscii(payload);
    case FormatId.SORTED_PACKED:
      return decodeSortedPackedFromAscii(payload);
    default:
      throw new Error(`Unknown format id: ${formatId}`);
  }
}
