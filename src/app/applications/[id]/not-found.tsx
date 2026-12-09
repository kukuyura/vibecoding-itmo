import Link from "next/link";

export default function ApplicationNotFound() {
  return (
    <main className="space-y-3">
      <h1 className="text-2xl font-semibold">Заявка не найдена</h1>
      <p className="text-muted">Возможно, она была удалена.</p>
      <Link href="/applications" className="text-accent underline">
        Вернуться к списку
      </Link>
    </main>
  );
}
