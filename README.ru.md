# Каталог игр сообщества MetaBoard

[English](README.md) | Русский

Отдельный репозиторий-витрина проверенных пользовательских игр для **[MetaBoard](https://deedtm.github.io/metaboard/)**.

- **Живой индекс каталога:** [`https://deedtm.github.io/metaboard-catalog/index.json`](https://deedtm.github.io/metaboard-catalog/index.json)
- **Гайд для разработчиков:** [Создание игр для MetaBoard](https://github.com/deedtm/metaboard/blob/main/docs/dev/CREATING_GAMES.ru.md)

## Как это устроено

1. Основной репозиторий **[MetaBoard](https://github.com/deedtm/metaboard)** остаётся чистым — в нём лежат только официальные встроенные игры.
2. В этом репозитории хранится список принятых игр (`index.json`): название, описание, автор, ссылка на бандл и зафиксированная контрольная сумма **SHA-256**.
3. Файлы пользовательских игр авторы хостят у себя (например, через GitHub Pages или Releases) — поэтому каталог не раздувается даже при большом числе игр. Эталонные примеры от `MetaBoard` лежат здесь в папке `games/<id>/`.
4. На каждый Pull Request автоматически запускается проверка:
   - схема `index.json`, уникальность `id` и `author.name` (рекомендуются `author.handle` и `url`)
   - совпадение SHA-256 каждого бандла
   - аудит безопасности (блокируются сеть, `eval`, cookies, хранилище браузера, редиректы и системные API)
   - прогон игрового контракта `validateGameModule()` для всех составов игроков и зрителя

## Примеры разного уровня сложности (`author: MetaBoard`)

Три готовые игры показывают, как устроены модули разного уровня — от простого до продвинутого:

| Уровень | Игра | Что показывает |
| --- | --- | --- |
| Простая | [`connect-four`](games/connect-four/) | Адаптивная сетка (8×8 по умолчанию, 6×7–10×10), полный раунд `1+1`, анимация падения, угроза, звуки, векторная иконка |
| Средняя | [`corners`](games/corners/) | Подсветка углов, цепочки прыжков BFS, `flipForSeat1`, настройки режимов, полный раунд `1+1`, счётчик, звуки и хаос-связь (`corners-surge` → сапёр / реверси) |
| Сложная | [`memory-duel`](games/memory-duel/) | 2–6 игроков, сокрытие секретных карт, режим с ловушками, полный раунд, векторные SVG-символы, серии и 2 хаос-связи (`memory-insight` → официальные игры и `memory-echo-shift` → «Четыре в ряд» / «Уголки») |

## Как добавить свою игру

1. В `deedtm/metaboard` (после `npm ci && npm run build:packages`) создай, собери и проверь модуль:
   ```bash
   npm run create-game my-game
   npx esbuild ./my-game/index.ts --bundle --format=esm --platform=neutral --target=es2022 --outfile=./my-game/bundle.mjs
   npm run validate-game ./my-game/bundle.mjs
   ```
2. Размести собранный `bundle.mjs` по HTTPS с разрешённым CORS (например, GitHub Pages или Releases).
3. Сделай форк этого репозитория и добавь запись в `index.json`: `author.name`, `author.handle`, `bundleUrl` и точный `sha256`.
4. Открой Pull Request — автоматика сама прогонит проверки и оставит комментарий с результатом.

> Пометка `"verified": true` выставляется только мейнтейнером (для официального автора `MetaBoard` и проверенных разработчиков).
