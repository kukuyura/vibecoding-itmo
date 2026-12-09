import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { ApplicationsList } from "@/components/ApplicationsList";

export default function ApplicationsPage() {
  return (
    <main className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Заявки</h1>
        <p className="mt-1 text-sm text-muted">
          Подбор кружков «Рядом» — рабочий список для сотрудника
        </p>
      </div>
      <Suspense fallback={<p className="text-sm text-muted">Загрузка заявок…</p>}>
        <ApplicationsContent />
      </Suspense>
    </main>
  );
}

async function ApplicationsContent() {
  await connection();
  const applications = await prisma.application.findMany({
    orderBy: { createdAt: "desc" },
  });

  return <ApplicationsList applications={applications} />;
}
