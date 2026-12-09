import Link from "next/link";

export function AppHeader() {
  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            Сотрудник
          </p>
          <Link href="/applications" className="text-lg font-semibold">
            Рядом CRM
          </Link>
        </div>
        <nav className="flex items-center gap-3 text-sm">
          <Link
            href="/applications"
            className="rounded-md px-2 py-1 text-muted hover:bg-background hover:text-foreground"
          >
            Заявки
          </Link>
          <Link
            href="/applications/new"
            className="rounded-md bg-accent px-3 py-1.5 font-medium text-white hover:opacity-90"
          >
            Новая заявка
          </Link>
        </nav>
      </div>
    </header>
  );
}
