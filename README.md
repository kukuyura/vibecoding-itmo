# CRM-лайт «Рядом»

Учебная CRM для сотрудника «Рядом»: обработка заявок на ручной подбор кружков.

План и границы проекта: [Plan.md](./Plan.md).

Видео-демо: _ссылка будет добавлена позже_.

## Стек

- Next.js (App Router) + TypeScript
- PostgreSQL
- Prisma `6.19.3`
- Zod

## Установка

```bash
npm install
```

## База данных

1. Скопируйте переменные окружения:

```bash
cp .env.example .env
```

2. Задайте рабочий `DATABASE_URL` в `.env`, например:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/ryadom_crm?schema=public"
```

3. Примените миграции:

```bash
npx prisma migrate dev
```

4. Заполните учебными заявками (ровно 3):

```bash
npm run db:seed
```

5. Сброс учебных данных к тем же 3 заявкам (удаление всех + seed):

```bash
npm run db:reset
```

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
2. `npm run build && npm run start`
3. В списке должно быть 3 заявки
4. Создайте новую заявку, смените статус, обновите страницу
5. Удалите заявку и убедитесь, что она исчезла из списка
