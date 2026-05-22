# Acceptance checklist

> Строгость: [risks-and-ambiguities.md](risks-and-ambiguities.md). «2× на любых входах» — только для **strict**-кейсов.
>
> Статус на 2026-05-22: чеклист закрыт. Проверено командами `npm run typecheck`, `npm test`, `npm run report`.

## Функциональность

- [x] `serialize(nums: number[]): string` реализована
- [x] `deserialize(s: string): number[]` реализована
- [x] Round-trip: `sameBag(nums, deserialize(serialize(nums)))` для всех тестов
- [x] Порядок на выходе может быть каноническим (sorted) — задокументировано
- [x] Повторы (кратности) сохраняются

## Ограничения домена

- [x] Валидация: 5 ≤ n ≤ 1000
- [x] Валидация: каждый элемент целое, 1 ≤ x ≤ 300
- [x] Некорректный вход даёт понятную ошибку

## Сжатие

- [x] Все **strict**-кейсы из [test-plan.md](test-plan.md): `ratio >= 2`
- [x] `short-5-asc` (informational): round-trip, `compact < naive`, ratio в отчёте
- [x] Property-тест: 10_000 bags, **n >= 50**, ratio >= 2
- [x] Не используется gzip/deflate/lz-string и аналоги
- [x] Сжатие доменное (частоты, ранги, битовые маски)
- [x] README упоминает bag и информационный предел для короткого эталона

## ASCII

- [x] Все символы строки `charCodeAt(c) <= 127`
- [x] Рекомендуется: только печатные `32..126`
- [x] Нет бинарных non-ASCII вставок

## Тесты для сдачи

- [x] Простейшие короткие кейсы
- [x] Случайные: 50, 100, 500, 1000 чисел
- [x] Граничные: однозначные / двузначные / трёхзначные
- [x] Граничный: 900 элементов (300 значений × 3)
- [x] Таблица: исходная строка, сжатая строка, коэффициент
- [x] `artifacts/compression-report.md` сгенерирован командой

## TypeScript / проект

- [x] TypeScript strict
- [x] `npm run typecheck` без ошибок
- [x] `npm test` без падений
- [x] README: запуск, описание алгоритма, формат ratio

## Качество кода

- [x] Модульная структура: naive, codec, formats, facade
- [x] Нет мёртвого кода / закомментированных экспериментов
- [x] Комментарии только там, где формула rank/unrank неочевидна
- [x] Нет однобуквенных имён переменных, параметров, функций и методов
- [x] Все функции и методы имеют JSDoc на русском языке

## Manual smoke

1. `npm install && npm test`
2. `npm run report` — ratio ≥ 2 на всех strict-строках отчёта
3. `edge-triple-900` — ratio сильно больше 2
4. `short-5-same` — ratio ≥ 2 при n=5
5. `short-5-asc` — round-trip OK; ratio может быть < 2 (ожидаемо)
