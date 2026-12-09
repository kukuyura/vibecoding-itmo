# CRM-лайт «Рядом»

Учебная CRM для сотрудника «Рядом»: обработка заявок на ручной подбор кружков.

План и границы проекта: [Plan.md](./Plan.md).

Видео-демо (3–5 мин, Яндекс Диск, доступ по ссылке):  
**[вставить ссылку после загрузки записи]** — в ролике: запуск, список после `seed`, создание заявки, смена статуса, обновление страницы, удаление. Видеофайл в git не кладём.

## Стек

- Next.js (App Router) + TypeScript
- PostgreSQL
- Prisma `6.19.3`
- Zod

## Требования

- Node.js **20.19+** или **22.13+** (на Fedora при Node 20.17 обновите Node — иначе будут предупреждения `EBADENGINE`)
- Локальный PostgreSQL, слушающий `localhost:5432`

## Установка

```bash
npm install
cp .env.example .env
```

Предупреждения npm про peer-зависимости eslint обычно не мешают запуску. Критично другое: **должен работать PostgreSQL**.

## PostgreSQL (Fedora / локально)

Ошибка `P1001: Can't reach database server at localhost:5432` значит, что Postgres не запущен или нет БД.

```bash
# установить (если ещё нет)
sudo dnf install -y postgresql-server postgresql

# инициализация один раз
sudo postgresql-setup --initdb

# запуск и автозагрузка
sudo systemctl enable --now postgresql

# проверить порт
ss -ltnp | grep 5432
# или: pg_isready -h localhost -p 5432
```

Создать учебную роль и БД (под суперпользователем `postgres`):

```bash
sudo -u postgres psql <<'SQL'
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'ryadom') THEN
    CREATE ROLE ryadom LOGIN PASSWORD 'ryadom_local' SUPERUSER;
  END IF;
END
$$;
SELECT 'CREATE DATABASE ryadom_crm OWNER ryadom'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'ryadom_crm')\gexec
SQL
```

В `.env` должна быть строка (как в `.env.example`):

```env
DATABASE_URL="postgresql://ryadom:ryadom_local@localhost:5432/ryadom_crm?schema=public"
```

Если Postgres требует peer-auth только через сокет, для TCP может понадобиться правка `pg_hba.conf` (метод `scram-sha-256` / `md5` для `127.0.0.1/32`) и `sudo systemctl reload postgresql`.

### Быстрая проверка доступа

```bash
psql "postgresql://ryadom:ryadom_local@localhost:5432/ryadom_crm" -c 'select 1'
```

## Миграции и учебные данные

```bash
npx prisma migrate dev
npm run db:seed    # ровно 3 контрольные заявки
npm run db:reset   # удалить все заявки и снова засеять те же 3
```

Предупреждение Prisma про deprecated `package.json#prisma` и совет про `prisma.config.ts` **игнорируем**: по заданию `prisma.config.ts` и `@prisma/adapter-pg` использовать нельзя; `DATABASE_URL` читается через `env` в `schema.prisma`.

## Запуск приложения

```bash
npm run dev
```

Откройте [http://localhost:3000](http://localhost:3000) — список заявок.

## Экраны CRM

| Маршрут | Назначение |
| --- | --- |
| `/` | редирект на список |
| `/applications` | список заявок |
| `/applications/new` | создание |
| `/applications/[id]` | карточка, редактирование, смена статуса, удаление |

## Проверка сценария

1. `npm run db:reset`
2. `npm run build && npm run start` (или `npm run dev`)
3. В списке должно быть 3 заявки
4. Создайте новую заявку, смените статус, обновите страницу
5. Удалите заявку и убедитесь, что она исчезла из списка
