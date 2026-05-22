# Acceptance checklist

> Строгость: [risks-and-ambiguities.md](risks-and-ambiguities.md). «2× на любых входах» — только для **strict**-кейсов.

## Функциональность

- [ ] `serialize(nums: number[]): string` реализована
- [ ] `deserialize(s: string): number[]` реализована
- [ ] Round-trip: `sameBag(nums, deserialize(serialize(nums)))` для всех тестов
- [ ] Порядок на выходе может быть каноническим (sorted) — задокументировано
- [ ] Повторы (кратности) сохраняются

## Ограничения домена

- [ ] Валидация: 5 ≤ n ≤ 1000
- [ ] Валидация: каждый элемент целое, 1 ≤ x ≤ 300
- [ ] Некорректный вход даёт понятную ошибку

## Сжатие

- [ ] Все **strict**-кейсы из [test-plan.md](test-plan.md): `ratio >= 2`
- [ ] `short-5-asc` (informational): round-trip, `compact < naive`, ratio в отчёте
- [ ] Property-тест: 10_000 bags, **n >= 50**, ratio >= 2
- [ ] Не используется gzip/deflate/lz-string и аналоги
- [ ] Сжатие доменное (частоты, ранги, битовые маски)
- [ ] README упоминает bag и информационный предел для короткого эталона

## ASCII

- [ ] Все символы строки `charCodeAt(c) <= 127`
- [ ] Рекомендуется: только печатные `32..126`
- [ ] Нет бинарных non-ASCII вставок

## Тесты для сдачи

- [ ] Простейшие короткие кейсы
- [ ] Случайные: 50, 100, 500, 1000 чисел
- [ ] Граничные: однозначные / двузначные / трёхзначные
- [ ] Граничный: 900 элементов (300 значений × 3)
- [ ] Таблица: исходная строка, сжатая строка, коэффициент
- [ ] `artifacts/compression-report.md` или эквивалент сгенерирован командой

## TypeScript / проект

- [ ] TypeScript strict
- [ ] `npm run typecheck` без ошибок
- [ ] `npm test` без падений
- [ ] README: запуск, описание алгоритма, формат ratio

## Качество кода

- [ ] Модульная структура: naive, codec, formats, facade
- [ ] Нет мёртвого кода / закомментированных экспериментов
- [ ] Комментарии только там, где формула rank/unrank неочевидна

## Manual smoke

1. `npm install && npm test`
2. `npm run report` — ratio ≥ 2 на всех strict-строках отчёта
3. `edge-triple-900` — ratio сильно больше 2
4. `short-5-same` — ratio ≥ 2 при n=5
5. `short-5-asc` — round-trip OK; ratio может быть < 2 (ожидаемо)
