export const MIN_N = 5;
export const MAX_N = 1000;
export const MIN_VALUE = 1;
export const MAX_VALUE = 300;
export const DOMAIN_SIZE = 300;
export const BITS_PER_COUNT = 10; // max count 1000 < 2^10

export const FormatId = {
  FREQ_PACKED: "1",
  COMBINATORIAL: "2",
  UNIFORM_COUNT: "4",
  MULTISET_RANK: "5",
  SINGLE_VALUE: "6",
  SORTED_PACKED: "7",
} as const;

export type FormatChar = (typeof FormatId)[keyof typeof FormatId];
