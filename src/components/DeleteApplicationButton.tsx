"use client";

import { useTransition } from "react";
import { deleteApplication } from "@/app/actions/applications";

type DeleteApplicationButtonProps = {
  applicationId: string;
  label: string;
};

export function DeleteApplicationButton({
  applicationId,
  label,
}: DeleteApplicationButtonProps) {
  const [pending, startTransition] = useTransition();

  function handleDelete() {
    const confirmed = window.confirm(
      `Удалить заявку «${label}»? Это действие нельзя отменить.`,
    );
    if (!confirmed) {
      return;
    }

    startTransition(async () => {
      await deleteApplication(applicationId);
    });
  }

  return (
    <section className="rounded-lg border border-border bg-surface p-4">
      <h2 className="text-lg font-semibold">Удаление</h2>
      <p className="mt-1 text-sm text-muted">
        Заявка исчезнет из списка без возможности восстановления.
      </p>
      <button
        type="button"
        onClick={handleDelete}
        disabled={pending}
        className="mt-3 rounded-md border border-danger bg-danger-soft px-4 py-2 font-medium text-danger hover:opacity-90 disabled:opacity-60"
      >
        {pending ? "Удаляем…" : "Удалить заявку"}
      </button>
    </section>
  );
}
