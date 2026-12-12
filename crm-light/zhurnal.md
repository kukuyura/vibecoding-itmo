# Журнал правок (продолжение)

Это продолжение журналов прошлых проектов «Рядом»: первый — `06-zhurnal.md` (проект ryadom), второй — `zhurnal.md` лендинга. Ниже — итерации CRM-лайт.

**ИИ-помощник:** Cursor Agent.

---

## Этап 4 — UI не показывает новый статус без hard-refresh

Задача: После смены статуса на карточке список `/applications` и блок «Текущий: …» должны сразу показывать новый статус (после revalidate / refresh), без жёсткого обновления страницы.

Промпт 1: В `updateApplicationStatus` после успешного update в БД вернуть сообщение «Статус обновлён», но не вызывать сброс кэша путей (`revalidatePath` / `revalidateApplicationPaths`) — учебная ошибка этапа 4 для журнала.

Что не так в результате: Сообщение об успехе есть, PostgreSQL уже хранит новый статус, но интерфейс списка и «Текущий: …» на карточке могут показывать старое значение, пока не сделаешь hard-refresh.

Где смотрел: Карточка `/applications/[id]` → блок смены статуса → переход в список `/applications` без hard-refresh; сверка с PostgreSQL.

Ожидал: После смены статуса список и карточка сразу показывают новый статус.

Получил: UI отстаёт от БД до ручного hard-refresh; причина — после `updateApplicationStatus` не вызывается `revalidateApplicationPaths(id)`.

Промпт 2: Точечно вернуть `revalidateApplicationPaths(id)` после успешного update в `updateApplicationStatus`; в `StatusChanger` после успеха вызвать `router.refresh()` и поставить `key={currentStatus}` на select; оформить корневой `zhurnal.md` как продолжение журналов прошлых проектов; коммит на feature-ветке; проверить build, смену статуса и повтор после `npm run db:reset`.

Повторная проверка: `npm run build` успешен. Сценарий после фикса: на карточке NEW → PARENT_REPLIED, сообщение «Статус обновлён», «Текущий: Родитель ответил», список `/applications` сразу показывает новый статус без hard-refresh, PostgreSQL совпадает. Повтор после `npm run db:reset`: снова 3 seed-заявки; тот же сценарий смены статуса на карточке → список и «Текущий» обновляются без «магии».

Что ушло в репозиторий: вызов `revalidateApplicationPaths(id)` в `updateApplicationStatus`; `router.refresh()` и `key={currentStatus}` в `StatusChanger`; корневой `zhurnal.md`.

---

## Этап 5 — слияние feature/crm-yadro в main

Задача: Слить feature-ветку в основную так, чтобы слияние было видно в истории; повторить основной сценарий из Plan.md из `main`.

Что сделали: `git merge --no-ff feature/crm-yadro` → коммит «Слияние feature/crm-yadro: ядро CRM».

Повторная проверка после слияния (ветка `main`): `npm run db:reset` → 3 заявки; `npm run build` успешен; сценарий create / смена статуса / удаление подтверждён ранее скриптом `scripts/verify-crm.ts` и ручной проверкой статуса после фикса этапа 4.
