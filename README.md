# PingBoard

![CI](https://github.com/Ekaterina737498/pingboard/actions/workflows/ci.yml/badge.svg)

Мониторинг доступности сайтов. PingBoard раз в минуту проверяет добавленные
адреса, хранит историю и пишет на почту, когда сайт перестаёт отвечать.

Это учебный проект для портфолио.

**Демо:** https://pingboard-dusky.vercel.app

- После простоя бесплатный сервер запускается около минуты.
- Пока API на Render спит (15 минут без входящих запросов), проверки не идут.
- Доступность демо зависит от сети. Если оно не открывается, смотрите
  скриншоты или [запустите проект локально](#запуск-в-docker).
- Вход через Google в демо может быть доступен только тестовым пользователям.

## Скриншоты

![Список сайтов](docs/images/dashboard.png)

![Страница сайта с историей проверок](docs/images/site-details.png)

![Вход](docs/images/login.png)

## Возможности

- Регистрация по email с подтверждением адреса и вход через Google.
- Список сайтов (до 10 на пользователя) с последним статусом.
- Страница сайта: аптайм за 24 часа и последние проверки.
- Письмо в момент падения сайта, а не на каждой неудачной проверке.
  Письма о падениях приходят только на подтверждённый адрес.
- Роли `USER` и `ADMIN`. Администратор через GraphQL API видит всех
  пользователей и сайты и может блокировать пользователей. Интерфейса
  администратора нет.
- История проверок хранится 7 дней.
- Тёмная и светлая темы. Анимации сделаны на Motion; при системной настройке
  «уменьшить движение» крупные движения отключаются.

## Стек

| Часть     | Технологии                                                                                                 |
| --------- | ---------------------------------------------------------------------------------------------------------- |
| Фронтенд  | Next.js 16, React 19, TypeScript, Apollo Client, Redux Toolkit, React Hook Form, Zod, Motion, Tailwind CSS |
| Бэкенд    | NestJS, GraphQL (Apollo Server), Prisma, PostgreSQL                                                        |
| Фон и кеш | BullMQ, Redis                                                                                              |
| Тесты     | Jest, Supertest, Vitest, React Testing Library                                                             |
| Инфра     | Docker Compose, GitHub Actions                                                                             |

## Архитектура

```mermaid
flowchart LR
  browser[Браузер] --> web[Next.js]
  web -- "прокси /graphql и /auth/google" --> api[NestJS API и воркеры]
  api --> db[(PostgreSQL)]
  api <--> redis[(Redis)]
  api -- "проверки раз в минуту" --> sites[Сайты пользователей]
  api --> mail[SMTP или Google Apps Script]
  api <--> google[Google OAuth]
```

API и обработчики очередей работают в одном процессе.

Как проходит проверка:

1. Планировщик BullMQ раз в минуту создаёт общую задачу.
2. Она добавляет отдельную задачу на каждый активный сайт. Одновременно
   выполняется до 5 задач, таймаут запроса к сайту — 10 секунд.
3. Результат сохраняется в PostgreSQL, последний статус кешируется в Redis.
4. Если сайт только что перестал отвечать, в очередь ставится письмо.
   При ошибке отправки очередь делает до 3 попыток.

Успехом считается HTTP-статус меньше 400. Переходы по редиректам не выполняются.

## Решения по безопасности

- Access-токен живёт 15 минут и хранится только в памяти страницы.
- Refresh-токен лежит в `httpOnly` cookie и меняется при каждом обновлении.
  Повторное использование старого токена завершает сессию. В базе хранится
  только его хеш. У пользователя одна активная refresh-сессия.
- Вход через Google: authorization code, `state`, `nonce` и PKCE. Существующий
  аккаунт связывается, только если Google отвечает за этот почтовый адрес
  (Gmail или Google Workspace).
- Ссылка подтверждения почты действует один раз в течение 24 часов.
  Само подтверждение происходит по нажатию кнопки.
- Лимиты на вход и регистрацию хранятся в Redis.
- Перед проверкой сайта запрещаются адреса из локальных и частных сетей
  (защита от SSRF, ограничение описано ниже).

## Запуск в Docker

Нужны Git и Docker Desktop (или Docker Engine с Compose).

```bash
git clone https://github.com/Ekaterina737498/pingboard.git
cd pingboard
```

Создайте в корне файл `.env` с двумя разными случайными строками:

```
JWT_ACCESS_SECRET=первая-случайная-строка
JWT_REFRESH_SECRET=вторая-случайная-строка
```

Не копируйте сюда `.env.example` целиком: адреса `localhost` из него не
подходят для контейнеров. Затем:

```bash
docker compose --profile app up -d --build --wait
```

- Сайт: http://localhost:3000
- Письма (Mailpit): http://localhost:8025
- GraphQL API: http://localhost:4000/graphql

Письма остаются в Mailpit и наружу не отправляются. Вход через Google
работает, только если задать `GOOGLE_CLIENT_ID` и `GOOGLE_CLIENT_SECRET`.

Остановка:

```bash
docker compose --profile app stop
```

## Разработка

Нужны Node.js 24 и Docker. Файл `.env` в корне из раздела выше нужен и здесь.

1. Скопируйте `.env.example` в `apps/api/.env` и замените значения JWT.
2. Установите зависимости и подготовьте базу:

```bash
npm install
npm ci --prefix apps/web
cd apps/api
npm ci
npx prisma generate
docker compose up -d --wait postgres redis mailpit
npx prisma migrate deploy
cd ../..
```

3. Запустите API и сайт одной командой:

```bash
npm run dev
```

Сайт может запуститься раньше API. Если появилась ошибка соединения,
подождите и обновите страницу.

## Тесты

Фронтенд:

```bash
cd apps/web
npm test
```

API. Для e2e-тестов нужны PostgreSQL, Redis и отдельная база. Один раз
создайте её из корня проекта:

```bash
docker compose up -d --wait postgres redis
docker compose exec postgres psql -U pingboard -c "CREATE DATABASE pingboard_test;"
```

Примените миграции (bash):

```bash
cd apps/api
DATABASE_URL="postgresql://pingboard:pingboard@localhost:5435/pingboard_test" npx prisma migrate deploy
```

То же в PowerShell:

```powershell
cd apps/api
$env:DATABASE_URL = "postgresql://pingboard:pingboard@localhost:5435/pingboard_test"
npx prisma migrate deploy
Remove-Item Env:DATABASE_URL
```

Затем в `apps/api`:

```bash
npm test
npm run test:e2e
```

GitHub Actions на каждый pull request и push в `main` запускает линтер,
тесты и сборку, а также поднимает проект в Docker и проверяет, что сайт и API
отвечают.

## Деплой

Демо использует бесплатные тарифы: Vercel (фронтенд), Render (API и Redis),
Neon (PostgreSQL) и Google Apps Script (почта). Инструкция:
[docs/deploy.md](docs/deploy.md).

## Известные ограничения

- Бесплатный API засыпает, поэтому демо не подходит для настоящего
  круглосуточного мониторинга.
- Бесплатный Redis на Render не сохраняет данные на диск: очередь, лимиты и
  ссылки подтверждения могут пропасть.
- Если сайт то падает, то восстанавливается, письма будут приходить повторно.
- Защита от SSRF проверяет DNS до запроса и не закрывает DNS rebinding.
- Письма в демо идут из личного Gmail с дневным лимитом и могут попадать в спам.

## Что можно улучшить

- Сообщать о падении только после нескольких неудачных проверок подряд.
- Закреплять проверенный IP за соединением, чтобы закрыть DNS rebinding.
- Вынести обработчики очередей в отдельный процесс.
- Добавить интерфейс администратора и сквозной тест в браузере.
