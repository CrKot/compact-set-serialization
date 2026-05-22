import { compressionRatio } from "./compression.js";
import { naiveSerialize } from "./naive.js";
import { serialize } from "./serialize.js";

export type CompressionRow = {
  label: string;
  naive: string;
  compact: string;
  naiveLen: number;
  compactLen: number;
  ratio: number;
  strict: boolean;
};

export type ReportCase = {
  label: string;
  input: number[];
  strict: boolean;
};

/**
 * Строит строки отчёта с эталонной и компактной сериализацией.
 *
 * @param cases Набор именованных тестовых кейсов.
 * @returns Строки отчёта с длинами и ratio.
 */
export function buildReport(cases: ReportCase[]): CompressionRow[] {
  return cases.map(({ label, input, strict }) => {
    const naive = naiveSerialize(input);
    const compact = serialize(input);
    const naiveLen = naive.length;
    const compactLen = compact.length;
    return {
      label,
      naive,
      compact,
      naiveLen,
      compactLen,
      ratio: compressionRatio(naiveLen, compactLen),
      strict,
    };
  });
}

/**
 * Обрезает длинную строку для человекочитаемого markdown-отчёта.
 *
 * @param value Исходная строка.
 * @param maxLength Максимальная длина preview.
 * @returns Исходная строка или укороченная версия с многоточием.
 */
function preview(value: string, maxLength = 48): string {
  if (value.length <= maxLength) return value;
  return `${value.slice(0, maxLength)}…`;
}

/**
 * Форматирует строки отчёта в markdown-таблицу и подробные preview-блоки.
 *
 * @param rows Строки отчёта.
 * @returns Markdown-документ.
 */
export function formatMarkdownTable(rows: CompressionRow[]): string {
  const lines = [
    "# Compression report",
    "",
    "| Label | Naive len | Compact len | Ratio | Strict |",
    "|-------|-----------|-------------|-------|--------|",
  ];
  for (const row of rows) {
    lines.push(
      `| ${row.label} | ${row.naiveLen} | ${row.compactLen} | ${row.ratio.toFixed(2)} | ${row.strict} |`,
    );
  }
  lines.push("");
  for (const row of rows) {
    lines.push(
      `## ${row.label}`,
      "",
      `**Naive:** \`${preview(row.naive)}\``,
      "",
      `**Compact:** \`${preview(row.compact)}\``,
      "",
      `**Ratio:** ${row.ratio.toFixed(2)}`,
      "",
    );
  }
  return lines.join("\n");
}
