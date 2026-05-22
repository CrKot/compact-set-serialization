# Test plan

Набор тестов для сдачи и для CI. Каждый кейс фиксирует три поля из задания.

> Два уровня строгости: [risks-and-ambiguities.md](risks-and-ambiguities.md). Буквальное «2× на любых входах» для n=5 с `"1,2,3,4,5"` **не** используем как блокер CI.

## Метрики

```ts
interface CompressionCase {
  label: string;
  input: number[];
  naive: string;
  compact: string;
  naiveLen: number;
  compactLen: number;
  ratio: number; // naiveLen / compactLen
  strict: boolean; // ожидаем ratio >= 2 в CI
}
```

Генерация строки отчёта:

```md
| Кейс | len(naive) | len(compact) | ratio | naive (preview) | compact (preview) |
```

Preview: первые 40 символов + `…` если длиннее.

## Обязательные кейсы сдачи (строгий ratio ≥ 2)

Соответствуют списку из Google Docs. Все проходят `mustMeetStrictRatio` (n≥50 или длинный эталон / повторы).

### 1. Простейшие короткие (строгие)

| ID | input | strict | Примечание |
|----|-------|--------|------------|
| `short-5-same` | `[300,300,300,300,300]` | да | naiveLen=19 |
| `short-5-min` | `[1,1,1,1,1]` | да | одно значение |
| `short-5-mix` | `[1,10,100,50,300]` | да | naiveLen достаточна |

### 1b. Демо (informational, strict = false)

| ID | input | strict | Примечание |
|----|-------|--------|------------|
| `short-5-asc` | `[1,2,3,4,5]` | **нет** | naiveLen=9, 2× может быть недостижимо; round-trip обязателен |

### 2. Случайные (фиксированный seed, strict)

| ID | n | Генерация |
|----|---|-----------|
| `rand-50` | 50 | `seed=42`, uniform 1..300 |
| `rand-100` | 100 | `seed=42` |
| `rand-500` | 500 | `seed=42` |
| `rand-1000` | 1000 | `seed=42` |

Реализация:

```ts
function randomBag(n: number, seed: number): number[] {
  // mulberry32 или simple LCG
}
```

### 3. Граничные по разрядности (strict)

| ID | Описание | input |
|----|----------|-------|
| `edge-1digit` | только 1–9, n=50 | 50 чисел из 1..9 |
| `edge-2digit` | только 10–99, n=100 | 100 чисел из 10..99 |
| `edge-3digit` | только 100–300, n=100 | 100 чисел из 100..300 |
| `edge-all-1digit-max` | n=1000, только 1–9 | 1000 элементов с повторами |
| `edge-all-3digit-max` | n=1000, только 100–300 | худшая наивная длина |

### 4. Кейс «каждого по 3» (strict)

| ID | input |
|----|-------|
| `edge-triple-900` | для кажд `v` in 1..300: три раза `v` → массив длины 900 |

Проверка: `ratio` ≫ 2 (типично десятки раз).

## Дополнительные кейсы (рекомендуется)

| ID | Зачем |
|----|-------|
| `n-min-5` | нижняя граница n |
| `n-max-1000` | верхняя граница n |
| `sparse-1000` | 1000 уникальных значений невозможно; 1000 с max 300 unique — 1000 random |
| `two-values` | половина 1, половина 300 |
| `arithmetic-seq` | 5..104 (100 чисел) |

## Автоматические проверки

### Unit (каждый формат)

- encode → decode = sameBag
- только ASCII: `/^[\x20-\x7E]+$/` или stricter

### Integration (`serialize` / `deserialize`)

- round-trip на **всех** fixtures (включая informational)
- для `strict === true`: `compactLen <= Math.floor(naiveLen / 2)`
- для `strict === false`: `compactLen < naiveLen`

### Property

```ts
for (let i = 0; i < 10_000; i++) {
  const n = 50 + (i % 951); // только строгая зона: n >= 50
  const bag = randomBag(n, i);
  const c = serialize(bag);
  const naive = naiveSerialize(bag);
  assert(sameBag(bag, deserialize(c)));
  assert(c.length <= Math.floor(naive.length / 2));
}
```

## Пример строки отчёта (шаблон)

```md
# Compression report

| Label | Naive len | Compact len | Ratio |
|-------|-----------|-------------|-------|
| short-5-asc (info) | 9 | 7 | 1.29 |
| rand-1000 | 3999 | 412 | 9.70 |
| edge-triple-900 | 3899 | 45 | 86.64 |
```

## Генератор для сдачи

Скрипт `npm run report`:

1. Загрузить все fixtures (strict + informational).
2. Для каждого: naive, compact, ratio, флаг `strict`.
3. `assert(ratio >= 2)` только если `strict`.
4. Записать `artifacts/compression-report.md` (все строки, включая `short-5-asc`).
5. Exit code 1 при нарушении на strict-кейсах.

## Формат коэффициента для проверяющего

- **ratio = naiveLen / compactLen** (во сколько раз короче).
- **ratio ≥ 2** — на обязательных кейсах сдачи (список выше, strict).
- `short-5-asc` — в отчёте для прозрачности; см. [risks-and-ambiguities.md](risks-and-ambiguities.md).
