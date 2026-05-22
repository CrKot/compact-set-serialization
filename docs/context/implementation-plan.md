# Implementation plan

План реализации на TypeScript. **Статус на 2026-05-22: реализовано и проверено.**

Проверки:

- `npm run typecheck` — проходит.
- `npm test` — 35 тестов проходят.
- `npm run report` — генерирует `artifacts/compression-report.md`; все strict-кейсы имеют `ratio >= 2`.

Рабочие допущения (bag, строгая/короткая зона 2×): [risks-and-ambiguities.md](risks-and-ambiguities.md).

## Phase 0 — scaffold

1. Создать `package.json`:
   - `"type": "module"`;
   - scripts: `test`, `typecheck`, `report` (генерация таблицы сжатия);
   - devDependencies: `typescript`, `vitest`, `@types/node`.
2. `tsconfig.json`: `strict`, `target ES2022`, `moduleResolution bundler` или `node16`.
3. Папки `src/`, `tests/` по [technical-context.md](technical-context.md).

**Готово, когда:** `npm run typecheck` проходит на пустых заглушках.

---

## Phase 1 — эталон и валидация

Файл `src/naive.ts`:

- `naiveSerialize(nums: number[]): string`
- `naiveDeserialize(s: string): number[]`
- `naiveLength(nums: number[]): number`

Файл `src/validate.ts`:

- `validateInput(nums: number[]): void` — n, диапазон, целые числа.

Файл `src/compression.ts`:

- `mustMeetStrictRatio(naiveLen, n): boolean`
- `assertCompression(naiveLen, compactLen, n): void`

Файл `src/bag.ts`:

- `canonicalize(nums: number[]): number[]`
- `sameBag(a: number[], b: number[]): boolean` — сравнение через частоты.

Тесты `tests/naive.test.ts`:

- сортировка эталона;
- round-trip naive.

---

## Phase 2 — ASCII codec

Файл `src/asciiCodec.ts`:

- алфавит 64 или 94 печатных символов;
- `bytesToAscii(bytes: Uint8Array): string`
- `asciiToBytes(s: string): Uint8Array`
- только ASCII на выходе (`[...s].every(c => c.charCodeAt(0) <= 127)`).

Unit-тесты: случайные байты, пустой массив, граница длины.

---

## Phase 3 — биномиальные коэффициенты

Файл `src/binomial.ts`:

- `C(n: number, k: number): bigint` с таблицей/Pascal для n до ~1300.

Тесты: известные значения `C(5,2)=10`, `C(300,5)`.

---

## Phase 4 — формат `COMBINATORIAL` (уникальные, малый/средний n)

Файлы `src/formats/combinatorial.ts`:

- `encodeCombinatorial(sorted: number[]): string | null` — `null` если есть дубликаты;
- `decodeCombinatorial(payload: Uint8Array): number[]`;
- `rankSubset` / `unrankSubset`.

Тесты:

- n=5, `1,2,3,4,5`;
- n=5, пять раз `300`;
- n=50 случайных уникальных;
- round-trip + `sameBag`.

---

## Phase 5 — формат `UNIFORM_COUNT`

Файл `src/formats/uniform.ts`:

- детект: все 300 значений присутствуют с одинаковой кратностью k;
- encode/decode.

Тест: 900 элементов (300×3).

---

## Phase 6 — формат `FREQ_PACKED` (основной bag)

Файл `src/formats/freqPacked.ts`:

- построение `freq[1..300]`;
- sparse encoding (pairs) и dense encoding (300×10 bit);
- автовыбор короче payload внутри формата.

Тесты:

- случайные 50, 100, 500, 1000;
- все однозначные / двузначные / трёхзначные;
- ratio ≥ 2.

---

## Phase 7 — `MULTISET_RANK` fallback

Файл `src/formats/multisetRankFormat.ts`:

- универсальный rank/unrank multiset;
- подключён для `n <= 200`, где BigInt-ранжирование остаётся дешёвым и часто даёт лучший результат.

Дополнительно реализованы:

- `src/formats/singleValue.ts` — одно значение повторяется `n` раз;
- `src/formats/sortedPacked.ts` — 9 бит на значение в отсортированном списке.

---

## Phase 8 — фасад serialize / deserialize

Файл `src/serialize.ts`:

```ts
export function serialize(nums: number[]): string;
export function deserialize(s: string): number[];
```

Логика:

1. `validateInput`;
2. собрать кандидатов от всех форматов;
3. выбрать минимальную длину;
4. `assertCompression` против `naiveLength`;
5. вернуть строку с префиксом формата.

Файл `src/compressionReport.ts`:

- `buildReport(cases): CompressionRow[]`;
- `formatMarkdownTable(rows): string`.

---

## Phase 9 — тестовый отчёт для сдачи

Файл `tests/fixtures.ts`:

- именованные кейсы из [test-plan.md](test-plan.md).

Скрипт `src/cli/report.ts`:

- для каждого кейса: label, naive, compact, ratio, флаг `strict`;
- `assert ratio >= 2` только при `strict`;
- записать `artifacts/compression-report.md`.

Команда:

```bash
npm run report
```

---

## Phase 10 — property-based и стресс

`tests/property.test.ts`:

- 10_000 случайных bags, **n от 50 до 1000** (seed фиксирован);
- invariant: `sameBag`;
- invariant: ratio ≥ 2 (строгая зона).

---

## Phase 11 — README и сдача

- README: форматы, запуск, критерий ratio;
- абзац: bag, не gzip, информационный предел для `short-5-asc` (ссылка на risks-and-ambiguities).

---

## Порядок приоритетов (если мало времени)

1. Phase 0–2 + naive + codec.
2. `FREQ_PACKED` dense (300×10 bit) — покрывает большие n и кейс 900.
3. `COMBINATORIAL` — покрывает малый n без повторов.
4. `serialize` фасад + отчёт.
5. `MULTISET_RANK`, `SINGLE_VALUE`, `SORTED_PACKED` для улучшения коротких и средних кейсов.

---

## Риски

См. [risks-and-ambiguities.md](risks-and-ambiguities.md). Кратко:

| Риск | Митигация |
|------|-----------|
| Буквальное 2× на n=5 asc | Не strict; informational + README |
| Ошибка unrank | Brute-force n≤8 |
| Strict property падает | FREQ dense / MULTISET_RANK |

---

## Definition of Done

- [x] `npm test` green
- [x] Все **strict**-кейсы: ratio ≥ 2
- [x] `short-5-asc`: round-trip, в отчёте
- [x] `compression-report.md` сгенерирован
- [x] README с инструкцией и оговорками ТЗ
