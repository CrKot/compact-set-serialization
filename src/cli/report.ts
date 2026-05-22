import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildReport, formatMarkdownTable } from "../compressionReport.js";
import { FIXTURES } from "../../tests/fixtures.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const outPath = join(root, "artifacts/compression-report.md");

const rows = buildReport(FIXTURES);

for (const r of rows) {
  if (r.strict && r.ratio < 2) {
    throw new Error(`Strict case ${r.label} failed: ratio ${r.ratio}`);
  }
}

mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, formatMarkdownTable(rows), "utf8");
console.log(`Wrote ${outPath}`);
for (const r of rows) {
  console.log(
    `${r.label}: ${r.naiveLen} -> ${r.compactLen} (${r.ratio.toFixed(2)}x) strict=${r.strict}`,
  );
}
