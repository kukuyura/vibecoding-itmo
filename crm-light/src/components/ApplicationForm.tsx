"use client";

import { useActionState } from "react";
import type { Application, ApplicationStatus } from "@prisma/client";
import {
  createApplication,
  updateApplication,
} from "@/app/actions/applications";
import { STATUS_LABELS, STATUS_ORDER } from "@/lib/statuses";
import {
  emptyActionState,
  type ActionState,
  type FieldErrors,
} from "@/lib/validations";

type ApplicationFormProps = {
  mode: "create" | "edit";
  application?: Application;
};

type FieldName =
  | "childAge"
  | "districtOrSchool"
  | "convenientTime"
  | "contact"
  | "status"
  | "comment";

function FieldError({
  name,
  fieldErrors,
}: {
  name: FieldName;
  fieldErrors?: FieldErrors;
}) {
  const messages = fieldErrors?.[name];
  if (!messages?.length) {
    return null;
  }

  return (
    <p className="mt-1 text-sm text-danger" role="alert">
      {messages[0]}
    </p>
  );
}

export function ApplicationForm({ mode, application }: ApplicationFormProps) {
  const action =
    mode === "create"
      ? createApplication
      : updateApplication.bind(null, application!.id);

  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    action,
    emptyActionState(),
  );

  const defaults = {
    childAge: application?.childAge ?? "",
    districtOrSchool: application?.districtOrSchool ?? "",
    convenientTime: application?.convenientTime ?? "",
    contact: application?.contact ?? "",
    status: (application?.status ?? "NEW") as ApplicationStatus,
    comment: application?.comment ?? "",
  };

  return (
    <form action={formAction} className="space-y-4 rounded-lg border border-border bg-surface p-4">
      {state.message && !state.ok ? (
        <p className="rounded-md bg-danger-soft px-3 py-2 text-sm text-danger" role="alert">
          {state.message}
        </p>
      ) : null}

      <div>
        <label htmlFor="childAge" className="mb-1 block text-sm font-medium">
          Возраст ребёнка
        </label>
        <input
          id="childAge"
          name="childAge"
          defaultValue={defaults.childAge}
          className="w-full rounded-md border border-border bg-background px-3 py-2 outline-none focus:border-accent"
          autoComplete="off"
        />
        <FieldError name="childAge" fieldErrors={state.fieldErrors} />
      </div>

      <div>
        <label htmlFor="districtOrSchool" className="mb-1 block text-sm font-medium">
          Район или школа
        </label>
        <input
          id="districtOrSchool"
          name="districtOrSchool"
          defaultValue={defaults.districtOrSchool}
          className="w-full rounded-md border border-border bg-background px-3 py-2 outline-none focus:border-accent"
          autoComplete="off"
        />
        <FieldError name="districtOrSchool" fieldErrors={state.fieldErrors} />
      </div>

      <div>
        <label htmlFor="convenientTime" className="mb-1 block text-sm font-medium">
          Удобное время
        </label>
        <input
          id="convenientTime"
          name="convenientTime"
          defaultValue={defaults.convenientTime}
          className="w-full rounded-md border border-border bg-background px-3 py-2 outline-none focus:border-accent"
          autoComplete="off"
        />
        <FieldError name="convenientTime" fieldErrors={state.fieldErrors} />
      </div>

      <div>
        <label htmlFor="contact" className="mb-1 block text-sm font-medium">
          Способ связи
        </label>
        <input
          id="contact"
          name="contact"
          defaultValue={defaults.contact}
          className="w-full rounded-md border border-border bg-background px-3 py-2 outline-none focus:border-accent"
          autoComplete="off"
        />
        <FieldError name="contact" fieldErrors={state.fieldErrors} />
      </div>

      <div>
        <label htmlFor="status" className="mb-1 block text-sm font-medium">
          Статус воронки
        </label>
        <select
          id="status"
          name="status"
          defaultValue={defaults.status}
          className="w-full rounded-md border border-border bg-background px-3 py-2 outline-none focus:border-accent"
        >
          {STATUS_ORDER.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </select>
        <FieldError name="status" fieldErrors={state.fieldErrors} />
      </div>

      <div>
        <label htmlFor="comment" className="mb-1 block text-sm font-medium">
          Комментарий
        </label>
        <textarea
          id="comment"
          name="comment"
          rows={3}
          defaultValue={defaults.comment}
          className="w-full rounded-md border border-border bg-background px-3 py-2 outline-none focus:border-accent"
        />
        <FieldError name="comment" fieldErrors={state.fieldErrors} />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-accent px-4 py-2 font-medium text-white hover:opacity-90 disabled:opacity-60"
      >
        {pending
          ? "Сохраняем…"
          : mode === "create"
            ? "Создать заявку"
            : "Сохранить изменения"}
      </button>
    </form>
  );
}
