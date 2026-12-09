import { prisma } from "@/lib/prisma";
import { ApplicationsList } from "@/components/ApplicationsList";

export const dynamic = "force-dynamic";

export default async function ApplicationsPage() {
  const applications = await prisma.application.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Заявки</h1>
        <p className="mt-1 text-sm text-muted">
          Подбор кружков «Рядом» — рабочий список для сотрудника
        </p>
      </div>
      <ApplicationsList applications={applications} />
    </main>
  );
}
