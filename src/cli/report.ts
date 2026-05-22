import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildReport, formatMarkdownTable } from "../compressionReport.js";
import { FIXTURES } from "../../tests/fixtures.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const outPath = join(root, "artifacts/compression-report.md");

const rows = buildReport(FIXTURES);

for (const row of rows) {
  if (row.strict && row.ratio < 2) {
    throw new Error(`Strict case ${row.label} failed: ratio ${row.ratio}`);
  }
}

mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, formatMarkdownTable(rows), "utf8");
console.log(`Wrote ${outPath}`);
for (const row of rows) {
  console.log(
    `${row.label}: ${row.naiveLen} -> ${row.compactLen} (${row.ratio.toFixed(2)}x) strict=${row.strict}`,
  );
}
