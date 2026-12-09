# «Рядом» — лендинг версии 3 (учебный проект)

Учебный репозиторий курса по вайбкодингу. Продукт **«Рядом»** помогает занятым родителям подобрать кружки и секции для детей: лендинг с одним обещанием и формой заявки; несколько вариантов с ценой и дорогой команда собирает **вручную**. Версия 2 добавила вход и разграниченные списки; **версия 3** — постраничный вывод заявок.

**ИИ-помощник:** Cursor Agent (Composer).

Материалы первого проекта: папка [`ryadom/`](ryadom/).

- Спецификация: [`spec.md`](spec.md)
- План: [`Plan.md`](Plan.md)
- ADR (роли + пагинация): [`ADR.md`](ADR.md)
- Журнал: [`zhurnal.md`](zhurnal.md)

---

## Стек версии 3

| Слой | Технология |
| --- | --- |
| Фронт / лендинг | Next.js (App Router, TypeScript) |
| Валидация | Zod |
| Хранение | SQLite (`better-sqlite3`), единый файл с Better Auth |
| Auth | Better Auth (email + password, cookie-сессия библиотеки) |
| Списки | Пагинация: `page` / `pageSize` (default 10), SQL LIMIT/OFFSET |

---

## Запуск

1. `npm install`
2. Скопировать `.env.example` → `.env` (при необходимости измените `DATABASE_PATH`, `BETTER_AUTH_URL`)
3. `npm run dev`
4. Открыть http://localhost:3000

Учебные учётки **создаются при старте** (seed через Better Auth), отдельно скрипт не обязателен.

Продакшен-сборка:

```bash
npm run build
npm start
```

Файл базы по умолчанию: `./data/applications.db`.

---

## Учебные учётки

| Роль | Email | Пароль | Доступ |
| --- | --- | --- | --- |
| parent | parent@ryadom.local | Uchebny-roditel | Отправить заявку; список **своих** (постранично) |
| staff | team@ryadom.local | Uchebny-sotrudnik | Список **всех** входящих (постранично) |

Пароли хеширует Better Auth; в открытом виде в БД не хранятся. Самописных токенов и своей таблицы сессий нет.

---

## Сценарии

### Лендинг (сценарий v1 сохраняется)

1. Открыть `/`.
2. На первом экране увидеть:
   - заголовок: «Сверим кружок с вашей дорогой после работы»;
   - подзаголовок: «Укажите точку и бюджет — подберём варианты с ценой по данным организатора»;
   - кнопку: «Оставить заявку».
3. Без входа форма предлагает войти как родитель.
4. После входа parent заполняет поля и отправляет заявку → подтверждение приёма.

### Вход родителя и свои заявки

1. `/login` → `parent@ryadom.local` / `Uchebny-roditel`.
2. Отправить заявку с лендинга.
3. `/applications` — видна только своя заявка (`owner_id` = id родителя), страницами при большом числе.

### Вход сотрудника

1. Выйти (если нужно) → `/login` → `team@ryadom.local` / `Uchebny-sotrudnik`.
2. `/applications` — входящие страницами («Страница X из Y», «Назад»/«Вперёд»).

### Гость

- `/applications` → редирект на `/login`.
- `GET /api/applications` без cookie → **401**.

**Учебные данные:** не класть настоящие телефоны и email родителей.

---

## Как проверить пагинацию

Цель: у staff на page=1 и page=2 не больше `pageSize` заявок, `total` и `totalPages` корректны.

1. Поднять сервер (`npm run dev` или `npm run build && npm start`).
2. Войти как parent и создать **больше 10** заявок (UI или цикл curl после login).
3. Войти как staff.
4. Открыть `/applications` и `/applications?page=2` — на каждой странице ≤ 10 заявок, подпись «Страница X из Y».
5. API (с cookie staff после sign-in):

```bash
# Сохранить cookie после входа staff, затем:
curl -s -b cookies.txt 'http://localhost:3000/api/applications?page=1&pageSize=10'
curl -s -b cookies.txt 'http://localhost:3000/api/applications?page=2&pageSize=10'
```

Ожидаемый ответ (фрагмент): `{ "applications": [...], "page": 1, "pageSize": 10, "total": ≥11, "totalPages": ≥2 }`.  
Длина `applications` на странице ≤ `pageSize`.

Пример цикла создания заявок после login parent (cookie jar `cookies.txt`):

```bash
for i in $(seq 1 12); do
  curl -s -b cookies.txt -c cookies.txt -X POST http://localhost:3000/api/applications \
    -H 'Content-Type: application/json' \
    -d "{\"childAge\":\"7\",\"districtOrSchool\":\"Район $i\",\"convenientTime\":\"после 18:00\",\"contact\":\"parent@example.com\",\"routeOrigin\":\"работа\",\"budget\":\"до 5000\"}"
done
```

Вход (Better Auth):

```bash
curl -s -c cookies.txt -X POST http://localhost:3000/api/auth/sign-in/email \
  -H 'Content-Type: application/json' \
  -d '{"email":"parent@ryadom.local","password":"Uchebny-roditel"}'
```

---

## Маршруты

| Путь | Назначение |
| --- | --- |
| `/` | Лендинг + форма (POST только для parent) |
| `/login` | Вход email/password |
| `/applications` | Список по роли, постранично (`?page=`) |
| `/api/auth/*` | Better Auth handler |
| `POST /api/applications` | Только parent |
| `GET /api/applications` | Parent — свои; staff — все; `page`/`pageSize`; без сессии — 401 |

---

## Проверка API (curl)

Без cookie (ожидается 401):

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/api/applications
```

Вход и заявка родителя — через UI или cookie jar после `POST /api/auth/sign-in/email` (см. блок пагинации выше).

---

## Что не обещает версия 3

Каталог секций, оплату, статусы заявок, карточку родителя, воронку, автопоиск, очереди, Kubernetes/облако, своё хеширование паролей. Подробности — в `spec.md` и `ADR.md`.

---

## Контрольные коммиты

Ревьюер может восстановить каждую контрольную точку по тегу или полному хешу.

| Этап | Тег | Хеш | Сообщение коммита |
| --- | --- | --- | --- |
| Документы первой версии | `v1-docs` | `e3367fe3cc90aa2755cbea0836a45f0c85c18483` | Документы первой версии: spec.md, Plan.md и README |
| Версия 1: лендинг и заявка | `v1-landing` | `72ba017ee9154704ee52a7c7f0c91c2f74dda8ce` | Версия 1: лендинг и заявка |
| Исправление ошибки | `v1-fix` | `05dea01c995d04173ec00ccfb1cad0c43d2a3954` | Исправить сохранение заявки в SQLite на диск |
| Версия 2: вход и владелец | `v2-auth` | `1907ca4433ef1777fb934a5672275f6c2fbc3c64` | Версия 2: вход и владелец заявки |
| Версия 3: пагинация | `v3-pagination` | `e5a692130dda0a4c7188b40d1008b925804c3c54` | Версия 3: постраничный вывод заявок |

```bash
git checkout v1-landing   # рабочая версия 1
git checkout v2-auth      # вход и владелец
git checkout v3-pagination # актуальная версия 3
```

---

## SourceCraft (сдача)

Репозиторий курса:

`ssh://ssh.sourcecraft.dev/vibecoding-course/kulev-yury-printsipy-raboty-neyrosetey-i-vaybkoding.git`

Синхронизация с SourceCraft идёт через GitHub Actions (`.github/workflows/sync-sourcecraft.yml`): в секретах репозитория нужен **`SOURCECRAFT_SSH_PRIVATE_KEY`** (приватный ключ; публичный — в профиле SourceCraft). Workflow пушит текущую ветку в `main` SourceCraft и все теги `v*`.
