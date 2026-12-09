import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { ApplicationForm } from "@/components/ApplicationForm";
import { DeleteApplicationButton } from "@/components/DeleteApplicationButton";
import { StatusChanger } from "@/components/StatusChanger";
import { prisma } from "@/lib/prisma";
import { statusLabel } from "@/lib/statuses";

type ApplicationPageProps = {
  params: Promise<{ id: string }>;
};

export default function ApplicationPage({ params }: ApplicationPageProps) {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Загрузка карточки…</p>}>
      <ApplicationContent params={params} />
    </Suspense>
  );
}

async function ApplicationContent({ params }: ApplicationPageProps) {
  await connection();
  const { id } = await params;
  const application = await prisma.application.findUnique({ where: { id } });

  if (!application) {
    notFound();
  }

  const fields = [
    { label: "Возраст ребёнка", value: `${application.childAge}` },
    { label: "Район или школа", value: application.districtOrSchool },
    { label: "Удобное время", value: application.convenientTime },
    { label: "Способ связи", value: application.contact },
    { label: "Статус", value: statusLabel(application.status) },
    {
      label: "Комментарий",
      value: application.comment?.trim() ? application.comment : "—",
    },
  ];

  return (
    <main className="space-y-6">
      <div>
        <p className="text-sm text-muted">
          <Link href="/applications" className="hover:text-foreground">
            ← К списку заявок
          </Link>
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">
          Карточка заявки
        </h1>
      </div>

      <section className="rounded-lg border border-border bg-surface">
        <dl className="divide-y divide-border">
          {fields.map((field) => (
            <div
              key={field.label}
              className="grid gap-1 px-4 py-3 sm:grid-cols-[12rem_1fr] sm:gap-4"
            >
              <dt className="text-sm text-muted">{field.label}</dt>
              <dd className="font-medium whitespace-pre-wrap">{field.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <StatusChanger
        applicationId={application.id}
        currentStatus={application.status}
      />

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Редактирование</h2>
        <ApplicationForm mode="edit" application={application} />
      </section>

      <DeleteApplicationButton
        applicationId={application.id}
        label={application.districtOrSchool}
      />
    </main>
  );
}
