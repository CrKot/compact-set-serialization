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

function preview(s: string, max = 48): string {
  if (s.length <= max) return s;
  return `${s.slice(0, max)}…`;
}

export function formatMarkdownTable(rows: CompressionRow[]): string {
  const lines = [
    "# Compression report",
    "",
    "| Label | Naive len | Compact len | Ratio | Strict |",
    "|-------|-----------|-------------|-------|--------|",
  ];
  for (const r of rows) {
    lines.push(
      `| ${r.label} | ${r.naiveLen} | ${r.compactLen} | ${r.ratio.toFixed(2)} | ${r.strict} |`,
    );
  }
  lines.push("");
  for (const r of rows) {
    lines.push(
      `## ${r.label}`,
      "",
      `**Naive:** \`${preview(r.naive)}\``,
      "",
      `**Compact:** \`${preview(r.compact)}\``,
      "",
      `**Ratio:** ${r.ratio.toFixed(2)}`,
      "",
    );
  }
  return lines.join("\n");
}
