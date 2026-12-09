"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth-client";
import type { ApplicationInput, FieldErrors } from "@/lib/schema";

const initialValues: ApplicationInput = {
  childAge: "",
  districtOrSchool: "",
  convenientTime: "",
  contact: "",
  routeOrigin: "",
  budget: "",
};

type ApiResponse = {
  ok: boolean;
  message?: string;
  formError?: string;
  fieldErrors?: FieldErrors;
  id?: number;
};

export function ApplicationForm() {
  const { data: session, isPending } = authClient.useSession();
  const [values, setValues] = useState<ApplicationInput>(initialValues);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const role = (session?.user as { role?: string } | undefined)?.role;
  const isParent = Boolean(session?.user) && role === "parent";

  function updateField<K extends keyof ApplicationInput>(
    key: K,
    value: ApplicationInput[K],
  ) {
    setValues((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setFormError(null);
    setSuccess(null);

    try {
      const response = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = (await response.json()) as ApiResponse;

      if (!response.ok || !data.ok) {
        setFieldErrors(data.fieldErrors ?? {});
        setFormError(
          data.formError ??
            "Не удалось отправить заявку. Проверьте поля и попробуйте снова.",
        );
        return;
      }

      setSuccess(
        data.message ??
          "Заявка принята. Мы свяжемся указанным способом связи.",
      );
      setValues(initialValues);
      setFieldErrors({});
    } catch {
      setFormError(
        "Сеть недоступна или сервер не ответил. Попробуйте ещё раз чуть позже.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (isPending) {
    return (
      <div className="form-panel">
        <p className="hint">Проверяем сессию…</p>
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="form-panel auth-gate">
        <h3>Чтобы оставить заявку, войдите как родитель</h3>
        <p>
          Сценарий версии 1 сохраняется: заявка уходит в SQLite после входа
          учебной учёткой родителя. Гостю списки и отправка недоступны.
        </p>
        <div className="cta-row">
          <Link className="button" href="/login?next=/">
            Войти как родитель
          </Link>
        </div>
      </div>
    );
  }

  if (!isParent) {
    return (
      <div className="form-panel auth-gate">
        <h3>Заявку отправляет только родитель</h3>
        <p>
          Вы вошли как сотрудник. Смотрите входящие на странице заявок — форма
          лендинга доступна учётке parent.
        </p>
        <div className="cta-row">
          <Link className="button" href="/applications">
            Открыть входящие
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form className="form-panel" onSubmit={onSubmit} noValidate>
      {formError ? (
        <div className="alert alert-error" role="alert">
          {formError}
        </div>
      ) : null}

      {success ? (
        <div className="alert alert-success" role="status">
          {success}
        </div>
      ) : null}

      <div className="form-grid">
        <div className="field">
          <label htmlFor="childAge">Возраст ребёнка</label>
          <p className="hint">От 4 до 12 лет</p>
          <input
            id="childAge"
            name="childAge"
            type="number"
            inputMode="numeric"
            min={4}
            max={12}
            placeholder="Например, 7"
            value={values.childAge}
            onChange={(e) => updateField("childAge", e.target.value)}
            aria-invalid={Boolean(fieldErrors.childAge)}
          />
          {fieldErrors.childAge ? (
            <span className="field-error">{fieldErrors.childAge}</span>
          ) : null}
        </div>

        <div className="field">
          <label htmlFor="districtOrSchool">Район или школа</label>
          <p className="hint">Ориентир локации семьи</p>
          <input
            id="districtOrSchool"
            name="districtOrSchool"
            type="text"
            placeholder="Например, Северный район / школа №12"
            value={values.districtOrSchool}
            onChange={(e) => updateField("districtOrSchool", e.target.value)}
            aria-invalid={Boolean(fieldErrors.districtOrSchool)}
          />
          {fieldErrors.districtOrSchool ? (
            <span className="field-error">{fieldErrors.districtOrSchool}</span>
          ) : null}
        </div>

        <div className="field">
          <label htmlFor="convenientTime">Удобное время</label>
          <p className="hint">Когда удобно обсудить варианты</p>
          <input
            id="convenientTime"
            name="convenientTime"
            type="text"
            placeholder="Например, будни после 19:00"
            value={values.convenientTime}
            onChange={(e) => updateField("convenientTime", e.target.value)}
            aria-invalid={Boolean(fieldErrors.convenientTime)}
          />
          {fieldErrors.convenientTime ? (
            <span className="field-error">{fieldErrors.convenientTime}</span>
          ) : null}
        </div>

        <div className="field">
          <label htmlFor="contact">Способ связи</label>
          <p className="hint">Учебный email или телефон</p>
          <input
            id="contact"
            name="contact"
            type="text"
            placeholder="parent@example.com или +7 900 000-00-00"
            value={values.contact}
            onChange={(e) => updateField("contact", e.target.value)}
            aria-invalid={Boolean(fieldErrors.contact)}
          />
          {fieldErrors.contact ? (
            <span className="field-error">{fieldErrors.contact}</span>
          ) : null}
        </div>

        <div className="field full">
          <label htmlFor="routeOrigin">Точка отсчёта маршрута</label>
          <p className="hint">Откуда считать дорогу: работа, дом и т.п.</p>
          <input
            id="routeOrigin"
            name="routeOrigin"
            type="text"
            placeholder="Например, офис у метро Центральная"
            value={values.routeOrigin}
            onChange={(e) => updateField("routeOrigin", e.target.value)}
            aria-invalid={Boolean(fieldErrors.routeOrigin)}
          />
          {fieldErrors.routeOrigin ? (
            <span className="field-error">{fieldErrors.routeOrigin}</span>
          ) : null}
        </div>

        <div className="field full">
          <label htmlFor="budget">Бюджет / ожидания по цене</label>
          <p className="hint">Ориентир для ручного подбора</p>
          <textarea
            id="budget"
            name="budget"
            placeholder="Например, до 5000 ₽ в месяц"
            value={values.budget}
            onChange={(e) => updateField("budget", e.target.value)}
            aria-invalid={Boolean(fieldErrors.budget)}
          />
          {fieldErrors.budget ? (
            <span className="field-error">{fieldErrors.budget}</span>
          ) : null}
        </div>
      </div>

      <div className="cta-row" style={{ marginTop: "1.25rem" }}>
        <button className="button" type="submit" disabled={submitting}>
          {submitting ? "Отправляем…" : "Отправить заявку"}
        </button>
        <Link className="button button-secondary" href="/applications">
          Мои заявки
        </Link>
      </div>
    </form>
  );
}
