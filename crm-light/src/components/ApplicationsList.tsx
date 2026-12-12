import Link from "next/link";
import type { Application } from "@prisma/client";
import { statusLabel } from "@/lib/statuses";

type ApplicationsListProps = {
  applications: Application[];
};

export function ApplicationsList({ applications }: ApplicationsListProps) {
  if (applications.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-surface px-4 py-10 text-center text-muted">
        Заявок пока нет.{" "}
        <Link href="/applications/new" className="text-accent underline">
          Создать первую
        </Link>
      </div>
    );
  }

  return (
    <ul className="overflow-hidden rounded-lg border border-border bg-surface">
      {applications.map((application, index) => (
        <li
          key={application.id}
          className={index > 0 ? "border-t border-border" : undefined}
        >
          <Link
            href={`/applications/${application.id}`}
            className="flex flex-col gap-1 px-4 py-3 hover:bg-background sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="font-medium">
                {application.districtOrSchool}
                <span className="font-normal text-muted">
                  {" "}
                  · {application.childAge} лет
                </span>
              </p>
              <p className="text-sm text-muted">{application.contact}</p>
            </div>
            <p className="text-sm text-muted">
              {statusLabel(application.status)}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
