# Algorithm design

Доменно-специфичное сжатие для **bag** целых `1..300`, `n ∈ [5, 1000]`, без gzip/deflate.

**Цель сжатия:** `len(compact) ≤ floor(len(naive) / 2)` в [строгой зоне](risks-and-ambiguities.md#рабочие-допущения-итог) (`n ≥ 50` или `naiveLen ≥ 20`). На коротких демо (n=5, `naiveLen < 20`) — максимально короткая строка и корректный round-trip; строгий 2× не гарантируем, если эталон уже короче информационного предела.

## Каноническая форма

Перед кодированием:

```ts
function canonicalize(nums: number[]): number[] {
  return [...nums].sort((a, b) => a - b);
}
```

Десериализация может возвращать отсортированный массив — это эквивалентно исходному bag.

## Обзор стратегии

Использовать **несколько форматов** с однобайтовым заголовком. При сериализации:

1. Построить каноническое представление.
2. Закодировать payload для каждого подходящего формата.
3. Выбрать формат с **минимальной** итоговой длиной.
4. Если `mustMeetStrictRatio(naiveLen, n)` — проверить `compactLen ≤ floor(naiveLen/2)`; иначе fallback (см. ниже).

На практике один **универсальный** формат (частотный + арифметическое кодирование вручную) может быть достаточен; мультиформат снижает риск на краевых n.

### Форматы (фактические ID)

| ID | Имя | Когда выигрывает |
|----|-----|------------------|
| `1` | `FREQ_PACKED` | Универсальный: sparse или dense вектор частот |
| `2` | `COMBINATORIAL` | Уникальные значения, rank подмножества |
| `4` | `UNIFORM_COUNT` | Все 300 значений с одинаковой кратностью (кейс ×3) |
| `5` | `MULTISET_RANK` | Rank всего bag через `bigint`, используется для `n <= 200` |
| `6` | `SINGLE_VALUE` | Одно значение повторяется `n` раз |
| `7` | `SORTED_PACKED` | 9 бит на значение в отсортированном списке |

Сериализация собирает все применимые кандидаты и выбирает самый короткий.

---

## Формат `UNIFORM_COUNT` (0x04)

Кейс: ровно 300 различных значений, у каждого count = k (например k=3, n=900).

Payload:

- `k` в 2 байтах (uint16, k ≤ 1000);
- опционально битовая маска «какие из 300 присутствуют» — если всегда все 300, маска не нужна.

Строка: 1 символ формата + base64-like payload для 2 байт `k` = **5 символов** при полном наборе.
Наивная: 900 чисел, минимум 900×1 + 899 запятых — тысячи символов.

---

## Формат `SORTED_PACKED` (`7`)

Отсортированный список значений кодируется по 9 бит на значение (`1..300` помещается в 9 бит).
Формат полезен как простой универсальный кандидат на коротких и средних входах.

## Формат `SINGLE_VALUE` (`6`)

Если все элементы равны одному значению, кодируются только значение и `n`. Это закрывает
короткие повторы вроде `300×5` и длинные однотипные массивы.

---

## Формат `COMBINATORIAL` (0x02)

Уникальные значения, отсортированный список `a1 < a2 < … < ak`, k = n.

Ранжирование: отобразить k-элементное подмножество `{1..300}` в число

\[
r \in \left[0, \binom{300}{k}\right)
\]

Алгоритм (combinadic / lexicographic):

```ts
function rankSubset(sortedUnique: number[]): bigint {
  let r = 0n;
  let prev = 0;
  for (let i = 0; i < sortedUnique.length; i++) {
    const v = sortedUnique[i];
    for (let x = prev + 1; x < v; x++) {
      r += binomial(300 - x, sortedUnique.length - i - 1);
    }
    prev = v;
  }
  return r;
}

function unrankSubset(k: number, rank: bigint): number[] {
  // обратный проход, биномиальные коэффициенты через BigInt
}
```

`binomial(n,k)` для n≤300, k≤1000 — таблица или `bigint` с мемоизацией.

Длина строки: минимальное число байт для rank, затем base64-like ASCII по 3 байта → 4 символа.

| k | log2(C(300,k)) | Символов ASCII (оценка) | Наивная (худш.) |
|---|----------------|--------------------------|----------------|
| 5 | ~37 бит | ~5–9 | 19 → нужно ≤9 ✓ |
| 50 | ~250 бит | ~45 | ~199 → ≤99 ✓ |

---

## Формат `FREQ_PACKED` (0x01) — основной для bag

### Шаг 1: частоты

```ts
const freq = new Uint16Array(301); // index 1..300
for (const x of nums) freq[x]++;
```

`sum(freq) = n`.

### Шаг 2: сжатый список ненулевых

Большинство ячеек 0. Кодировать:

1. `n` — uint16 (2 байта).
2. Количество ненулевых `m` — uint16.
3. Для каждой из m пар: `index` (1 байт, 1..300) + `count` (variable byte).

**Variable-byte count** (для count до 1000):

- 0–127: 1 байт с старшим битом 0;
- 128–1000: 2 байта.

### Шаг 3: альтернатива — полный вектор 300×10 бит

Если m близко к 300 (кейс 900), выгоднее **фиксированный** блок:

- 300 × 10 бит = 3000 бит = 375 байт → base64-like payload **500 символов** + 1 символ формата.
Наивная для 900 трёхзначных с запятыми: ~3900.
405 < 1950 ✓ — с большим запасом.

Для **n=1000** случайных: частоты разрежены — список пар `(idx, cnt)` короче 375 байт, если m ≪ 300.

### Шаг 4: ASCII

```ts
function bytesToAscii(bytes: Uint8Array): string {
  // base64-like printable ASCII alphabet: A-Z a-z 0-9 + /
}
```

Предпочтительно **блочное** кодирование по 3 байта → 4 символа base64-подобного алфавита — проще, чем одна гигантская `BigInt` на весь payload.

---

## Формат `MULTISET_RANK` (`5`)

Отсортированный bag длины n с повторами — ранжирование **мультимножеств**:

Число размещений: \(\binom{n + 299}{299}\).

Ранжирование через обобщённый combinadic по отсортированному массиву `a[0..n-1]`:

```ts
function rankMultiset(sorted: number[]): bigint {
  let r = 0n;
  for (let i = 0; i < sorted.length; i++) {
    const v = sorted[i];
    const prev = i === 0 ? 1 : sorted[i - 1];
    for (let x = prev; x < v; x++) {
      r += binomial(n - i - 1 + 300 - x, 300 - x); // уточнить формулу при реализации
    }
  }
  return r;
}
```

Точную формулу вывести при реализации (stars-and-bars / multiset combinadic).
Длина rank для n=1000, 300 типов — порядка **8230 бит** → ~1372 base64-like payload-символа — всё ещё < 1999.

Для **n=5** rank ~41 бит → ~6 символов < 9.

Этот формат **универсален**, но тяжелее в коде; в реализации подключается только для `n <= 200`.

---

## Заголовок строки

Минимальный префикс (все символы ASCII):

```
[formatId: 1 char][payload: encoded bytes]
```

Опционально:

- `version` nibble в старших битах `formatId`;
- CRC8/CRC16 в конце payload (1–2 символа) — не обязательно по ТЗ.

`formatId` — печатный символ `'1'..'5'` или байт 0x01..0x05 (оба ASCII).

---

## Fallback и гарантия 2×

Перед возвратом — `assertCompression` из [technical-context.md](technical-context.md) (с учётом `mustMeetStrictRatio`).

В **строгой зоне**, если лучший кандидат не укладывается в `floor(naiveLen/2)`:

1. Переключиться на `FREQ_PACKED` dense (300×10 бит) или `MULTISET_RANK`, если `n <= 200`.
2. Если всё ещё не укладывается — `throw` (ошибка реализации, не ТЗ).

В **короткой зоне** — вернуть самый короткий корректный вариант; `throw` только если `compactLen >= naiveLen`.

CI property-тест: **10_000 bags, n ≥ 50**, ratio ≥ 2.

---

## Псевдокод `serialize`

```ts
export function serialize(nums: number[]): string {
  validate(nums);
  const sorted = canonicalize(nums);
  const naiveLen = naiveSerialize(nums).length;

  const candidates = [
    encodeUniformIfApplicable(sorted),
    encodeSingleValueIfApplicable(sorted),
    encodeCombinatorialIfUnique(sorted),
    encodeSortedPacked(sorted),
    encodeFreqPacked(sorted),
    encodeMultisetRank(sorted),
  ].filter(Boolean) as string[];

  const best = candidates.reduce((a, b) => (a.length <= b.length ? a : b));
  assertCompression(naiveLen, best.length, nums.length);
  return best;
}
```

---

## Псевдокод `deserialize`

```ts
export function deserialize(s: string): number[] {
  const formatId = s[0];
  const payload = asciiToBytes(s.slice(1));
  switch (formatId) {
    case '1': return decodeFreqPacked(payload);
    case '2': return decodeCombinatorial(payload);
    case '4': return decodeUniform(payload);
    case '5': return decodeMultisetRank(payload);
    case '6': return decodeSingleValue(payload);
    case '7': return decodeSortedPacked(payload);
    default: throw new Error('Unknown format');
  }
}
```

Круговая проверка:

```ts
const nums = deserialize(serialize(input));
assertSameBag(input, nums);
```

`assertSameBag`: одинаковая длина, одинаковые частоты для всех 1..300.

---

## Биномиальные коэффициенты

Предвычислить `C[n][k]` для n≤1300 (для multiset rank), `bigint`:

```ts
const binom: bigint[][] = /* Pascal or log table */;
function C(n: number, k: number): bigint {
  if (k < 0 || k > n) return 0n;
  return binom[n][k];
}
```

Память: O(n²) допустимо при n≤1300.

---

## Сложность

| Операция | Время | Память |
|----------|-------|--------|
| sort | O(n log n) | O(n) |
| freq | O(n) | O(300) |
| rank/unrank | O(n × 300) worst | O(300²) bigint table |
| serialize total | O(n log n + 300²) при rank | приемлемо для n≤1000 |

---

## Отладка

- Логировать `formatId`, `naiveLen`, `compactLen`, `ratio` в тестах.
- Для падения ratio — сохранять `nums` в fixture JSON.
- Hex-дамп payload до ASCII для unit-тестов одного формата.
