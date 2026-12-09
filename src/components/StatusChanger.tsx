"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import type { ApplicationStatus } from "@prisma/client";
import { updateApplicationStatus } from "@/app/actions/applications";
import { STATUS_LABELS, STATUS_ORDER } from "@/lib/statuses";
import { emptyActionState, type ActionState } from "@/lib/validations";

type StatusChangerProps = {
  applicationId: string;
  currentStatus: ApplicationStatus;
};

export function StatusChanger({
  applicationId,
  currentStatus,
}: StatusChangerProps) {
  const router = useRouter();
  const boundAction = updateApplicationStatus.bind(null, applicationId);

  async function action(
    prev: ActionState,
    formData: FormData,
  ): Promise<ActionState> {
    const result = await boundAction(prev, formData);
    if (result.ok) {
      router.refresh();
    }
    return result;
  }

  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    action,
    emptyActionState(),
  );

  return (
    <section className="space-y-3 rounded-lg border border-border bg-surface p-4">
      <div>
        <h2 className="text-lg font-semibold">Смена статуса</h2>
        <p className="text-sm text-muted">
          Текущий: {STATUS_LABELS[currentStatus]}
        </p>
      </div>

      {state.message ? (
        <p
          className={`rounded-md px-3 py-2 text-sm ${
            state.ok
              ? "bg-accent-soft text-foreground"
              : "bg-danger-soft text-danger"
          }`}
          role="status"
        >
          {state.message}
        </p>
      ) : null}

      <form action={formAction} className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor="status-change" className="mb-1 block text-sm font-medium">
            Новый статус
          </label>
          <select
            key={currentStatus}
            id="status-change"
            name="status"
            defaultValue={currentStatus}
            className="w-full rounded-md border border-border bg-background px-3 py-2 outline-none focus:border-accent"
          >
            {STATUS_ORDER.map((status) => (
              <option key={status} value={status}>
                {STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-accent px-4 py-2 font-medium text-white hover:opacity-90 disabled:opacity-60"
        >
          {pending ? "Обновляем…" : "Обновить статус"}
        </button>
      </form>

      <div className="flex flex-wrap gap-2">
        {STATUS_ORDER.map((status) => (
          <form key={status} action={formAction}>
            <input type="hidden" name="status" value={status} />
            <button
              type="submit"
              disabled={pending || status === currentStatus}
              className={`rounded-md border px-3 py-1.5 text-sm ${
                status === currentStatus
                  ? "border-accent bg-accent-soft text-foreground"
                  : "border-border bg-background text-muted hover:border-accent hover:text-foreground"
              } disabled:opacity-60`}
            >
              {STATUS_LABELS[status]}
            </button>
          </form>
        ))}
      </div>
    </section>
  );
}
