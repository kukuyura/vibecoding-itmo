import Link from "next/link";
import { ApplicationForm } from "@/components/ApplicationForm";

export default function NewApplicationPage() {
  return (
    <main className="space-y-4">
      <div>
        <p className="text-sm text-muted">
          <Link href="/applications" className="hover:text-foreground">
            ← К списку заявок
          </Link>
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">
          Новая заявка
        </h1>
        <p className="mt-1 text-sm text-muted">
          Заполните поля для ручного подбора кружков
        </p>
      </div>
      <ApplicationForm mode="create" />
    </main>
  );
}
