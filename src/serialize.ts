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

function collectCandidates(
  sorted: number[],
  freq: Uint16Array,
  n: number,
): string[] {
  const out: string[] = [];
  const uniform = tryEncodeUniform(freq, n);
  if (uniform) out.push(uniform);
  const single = tryEncodeSingleValue(freq, n);
  if (single) out.push(single);
  const comb = tryEncodeCombinatorial(sorted, freq);
  if (comb) out.push(comb);
  out.push(encodeSortedPacked(sorted));
  out.push(encodeFreqPacked(freq, n));
  // Multiset rank is O(n) bigint work — only for smaller n; large n uses freq dense/sparse
  if (n <= 200) {
    out.push(encodeMultisetRank(sorted));
  }
  return out;
}

export function serialize(nums: number[]): string {
  validateInput(nums);
  const sorted = canonicalize(nums);
  const freq = buildFreq(sorted);
  const n = sorted.length;
  const naiveLen = naiveLength(nums);

  const candidates = collectCandidates(sorted, freq, n);
  let best = candidates[0]!;
  for (const c of candidates) {
    if (c.length < best.length) best = c;
  }

  assertCompression(naiveLen, best.length, n);
  return best;
}

export function deserialize(s: string): number[] {
  if (s.length === 0) throw new Error("Empty serialized string");
  const id = s[0]!;
  const rest = s.slice(1);
  switch (id) {
    case FormatId.FREQ_PACKED:
      return decodeFreqPackedFromAscii(rest);
    case FormatId.COMBINATORIAL:
      return decodeCombinatorialFromAscii(rest);
    case FormatId.UNIFORM_COUNT:
      return decodeUniformFromAscii(rest);
    case FormatId.MULTISET_RANK:
      return decodeMultisetRankFromAscii(rest);
    case FormatId.SINGLE_VALUE:
      return decodeSingleValueFromAscii(rest);
    case FormatId.SORTED_PACKED:
      return decodeSortedPackedFromAscii(rest);
    default:
      throw new Error(`Unknown format id: ${id}`);
  }
}
