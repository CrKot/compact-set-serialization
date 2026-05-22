# Compact set serialization (TypeScript)

Компактная сериализация **bag** целых чисел `1..300` (порядок не важен, кратности сохраняются) без gzip/deflate.

## Запуск

```bash
npm install
npm test
npm run typecheck
npm run report   # artifacts/compression-report.md
npm run check -- "[1,10,100,50,300]"
```

## API

```ts
import { serialize, deserialize } from './src/serialize.js';
import { naiveSerialize } from './src/naive.js';

const bag = [1, 10, 100, 50, 300];
const compact = serialize(bag);
const restored = deserialize(compact); // тот же bag (возможен sorted порядок)
```

## CLI для своего массива

```bash
npm run check -- "[1,10,100,50,300]"
npm run check -- 1,10,100,50,300
```

Команда печатает эталонную строку, компактную строку, восстановленный массив, `sameBag`, длины и `ratio`.

## Форматы (префикс ASCII)

| ID | Формат | Когда |
|----|--------|-------|
| `4` | Uniform count | Все 300 значений с одинаковой кратностью (кейс 900×3) |
| `6` | Single value | Одно число повторяется n раз |
| `2` | Combinatorial | Все элементы уникальны (rank подмножества) |
| `7` | Sorted packed | 9 бит на значение в отсортированном списке |
| `1` | Freq packed | Sparse или dense (300×10 бит) вектор частот |
| `5` | Multiset rank | Fallback для n ≤ 200 |

Выбирается строка **минимальной длины** среди кандидатов.

## Критерий сжатия

- Эталон: `sort` + `join(',')`.
- **ratio** = `naiveLen / compactLen` (≥ 2 на strict-кейсах из ТЗ).
- Подробнее: [docs/context/risks-and-ambiguities.md](docs/context/risks-and-ambiguities.md).

## Документация

| Файл | Содержание |
|------|------------|
| [docs/context/](docs/context/) | План, алгоритмы, тесты, оговорки ТЗ |

## Источник задания

[Google Docs](https://docs.google.com/document/d/1zurdClMlVYXzaJ2299H03h40LYNNTblsvXlca9IYtfw/edit?tab=t.0)
