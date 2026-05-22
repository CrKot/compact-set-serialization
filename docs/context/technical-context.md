# Technical context

> Рабочие допущения и спорные места ТЗ: [risks-and-ambiguities.md](risks-and-ambiguities.md).

## Почему задача решаема

Пространство значений **фиксировано**: только числа 1…300. Это не произвольная строка, а структурированный объект с огромной избыточностью в CSV-представлении.

Нижняя оценка информации (порядок не важен, bag из n элементов):

- Число размещений с повторениями: \(\binom{n + 300 - 1}{300 - 1}\) для отсортированного n-мултимножества.
- Грубая оценка: \(n \cdot \log_2 300 \approx n \cdot 8.23\) бит.

Сравнение с наивной строкой (худший случай — много трёхзначных чисел):

| n | Наивная длина (верхняя оценка) | Информация (~бит / 8 байт) | Требуется ≤ |
|---|-------------------------------|----------------------------|-------------|
| 5 | 5×3+4 = **19** | ~41 бит ≈ **6** символов | 9 |
| 50 | ~50×3+49 = **199** | ~412 бит ≈ **52** | 99 |
| 1000 | ~1000×3+999 = **3999** | ~8230 бит ≈ **1029** | 1999 |

Запас по энтропии достаточен для **строгой зоны** (n≥50, длинный эталон). Сложность реализации — ASCII-паковка и выбор формата.

**Не путать** с короткой зоной: при n=5 и `"1,2,3,4,5"` (naiveLen=9) теоретический минимум ~38 бит ≈ 6 символов base-94 + заголовок — **строгий 2× (≤4 символа) недостижим**. Это не баг кода; см. [risks-and-ambiguities.md](risks-and-ambiguities.md).

## Наивная длина — как считать

```ts
function naiveLength(nums: number[]): number {
  const sorted = [...nums].sort((a, b) => a - b);
  return sorted.join(',').length;
}
```

Длина цифр числа:

| Диапазон | Символов |
|----------|----------|
| 1–9 | 1 |
| 10–99 | 2 |
| 100–300 | 3 |

Запятые: `n - 1`.

## Худшие / важные случаи

| Кейс | naiveLen | Строгий 2×? | Примечание |
|------|----------|-------------|------------|
| 5× `300` | 19 | да (≤9) | одно значение + count |
| `1,2,3,4,5` | 9 | **нет** (инфо ~38 бит) | демо, informational |
| n=1000, 3-digit | ~3999 | да | основной stress |
| 900× count=3 | ~3500+ | да | `UNIFORM_COUNT` |
| rand n≥50 | ≥~100 | да | CI / property |

## Проверка сжатия в коде

```ts
export function mustMeetStrictRatio(naiveLen: number, n: number): boolean {
  return n >= 50 || naiveLen >= 20;
}

export function assertCompression(naiveLen: number, compactLen: number, n: number): void {
  if (!mustMeetStrictRatio(naiveLen, n)) return;
  if (compactLen > Math.floor(naiveLen / 2)) {
    throw new Error(`Compression ratio failed: ${compactLen} vs ${naiveLen}, n=${n}`);
  }
}
```

## Стек TypeScript

| Компонент | Выбор |
|-----------|--------|
| Runtime | Node.js 20+ |
| Сборка | `tsc` или `tsx` для скриптов |
| Тесты | Vitest |
| Большие целые | `bigint` для комбинаторного ранга |
| Зависимости | Минимум; без pako/zlib |

### Структура пакета (целевая)

```
compact-set-serialization/
  package.json
  tsconfig.json
  src/
    naive.ts
    asciiCodec.ts      # упаковка байт/bitstring → ASCII
    rank.ts            # ранжирование отсортированного bag
    formats.ts         # выбор формата, заголовок
    serialize.ts
    deserialize.ts
    compressionReport.ts
  tests/
    serialize.test.ts
    fixtures.ts
    golden-report.ts   # генерация таблицы для сдачи
```

## ASCII-кодирование

Требование: только ASCII. Практичный алфавит:

- **94 символа** `33..126` (печатные без пробела) → основание 94.
- Альтернатива: **64 символа** `A-Za-z0-9+/` (base64-подобное) — проще отлаживать.

Длина закодированной строки для payload из `B` байт:

\[
L \approx \lceil B \cdot 8 / \log_2(\text{alphabetSize}) \rceil + \text{overhead заголовка}
\]

Пример: 130 байт сырья → при base-94 ≈ 142 символа + 1–2 байта версии формата.

## Запрет «алгоритма сжатия» (прагматично)

**Запрещено:** универсальные компрессоры — `zlib`, `gzip`, `deflate`, `brotli`, `LZ4`,
`CompressionStream`, npm `pako` / `lz-string` и аналоги.

**Разрешено:** всё, что использует фиксированный домен `1..300`:

- битовые маски, вектор частот, комбинаторный rank (`bigint`);
- переменная длина полей **внутри своей схемы** (varint для count и т.п.).

Huffman/арифметическое кодирование как отдельный универсальный этап **не используем** —
достаточно частот и rank; так меньше споров с проверяющим.

## Валидация входа

При `serialize(nums)`:

- `5 <= nums.length <= 1000`;
- каждый элемент — целое, `1 <= x <= 300`;
- иначе `throw` с понятным сообщением.

При `deserialize(s)`:

- проверка версии/магического байта;
- проверка контрольной суммы (опционально, но полезно против битых строк);
- восстановленный массив проходит те же инварианты.

## Инструменты отчёта

```ts
type CompressionRow = {
  label: string;
  naive: string;
  compact: string;
  naiveLen: number;
  compactLen: number;
  ratio: number; // naiveLen / compactLen
};

function compressionRatio(naiveLen: number, compactLen: number): number {
  return naiveLen / compactLen;
}
```

Коэффициент для сдачи: `ratio = naiveLen / compactLen` (во сколько раз короче).

- **≥ 2** — на всех [обязательных кейсах сдачи](test-plan.md#обязательные-кейсы-сдачи-строгий-ratio--2).
- На `short-5-asc` — честное значение в таблице, без требования ≥ 2.
