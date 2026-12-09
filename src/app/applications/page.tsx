import Link from "next/link";
import { redirect } from "next/navigation";
import { SessionActions } from "@/components/SessionActions";
import {
  DEFAULT_PAGE_SIZE,
  listAllApplications,
  listApplicationsForOwner,
  normalizePagination,
} from "@/lib/db";
import { ensureAuthReady } from "@/lib/seed";
import { getAppSession } from "@/lib/session";

type ApplicationsSearchParams = {
  page?: string;
  pageSize?: string;
};

function parseSearchNumber(value: string | undefined, fallback: number): number {
  if (!value) {
    return fallback;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function pageHref(page: number, pageSize: number): string {
  const params = new URLSearchParams();
  params.set("page", String(page));
  if (pageSize !== DEFAULT_PAGE_SIZE) {
    params.set("pageSize", String(pageSize));
  }
  return `/applications?${params.toString()}`;
}

export default async function ApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<ApplicationsSearchParams>;
}) {
  await ensureAuthReady();
  const session = await getAppSession();

  if (!session) {
    redirect("/login?next=/applications");
  }

  const params = await searchParams;
  const { page: requestedPage, pageSize } = normalizePagination(
    parseSearchNumber(params.page, 1),
    parseSearchNumber(params.pageSize, DEFAULT_PAGE_SIZE),
  );

  const result =
    session.user.role === "staff"
      ? listAllApplications(requestedPage, pageSize)
      : listApplicationsForOwner(session.user.id, requestedPage, pageSize);

  const { applications, page, total, totalPages } = result;

  const title =
    session.user.role === "staff" ? "Входящие заявки" : "Мои заявки";
  const lead =
    session.user.role === "staff"
      ? "Сотрудник видит все заявки родителей — постранично."
      : "Родитель видит только заявки, которые оставил сам — постранично.";

  return (
    <div className="site-shell">
      <header className="site-header">
        <Link className="brand" href="/">
          Ря<span>дом</span>
        </Link>
        <div className="header-right">
          <p className="header-note">{title}</p>
          <SessionActions
            email={session.user.email}
            role={session.user.role}
          />
        </div>
      </header>

      <main className="section">
        <div className="section-head">
          <h1>{title}</h1>
          <p>{lead}</p>
        </div>

        {total === 0 ? (
          <div className="form-panel">
            <p className="hint">Пока нет заявок в этом списке.</p>
            {session.user.role === "parent" ? (
              <div className="cta-row" style={{ marginTop: "1rem" }}>
                <Link className="button" href="/#application">
                  Оставить заявку
                </Link>
              </div>
            ) : null}
          </div>
        ) : (
          <>
            <div className="applications-list">
              {applications.map((application) => (
                <article key={application.id} className="application-item">
                  <header>
                    <h2>Заявка №{application.id}</h2>
                    <p className="hint">
                      {application.createdAt}
                      {session.user.role === "staff"
                        ? ` · owner: ${application.ownerId}`
                        : ""}
                    </p>
                  </header>
                  <dl className="application-grid">
                    <div>
                      <dt>Возраст ребёнка</dt>
                      <dd>{application.childAge}</dd>
                    </div>
                    <div>
                      <dt>Район или школа</dt>
                      <dd>{application.districtOrSchool}</dd>
                    </div>
                    <div>
                      <dt>Удобное время</dt>
                      <dd>{application.convenientTime}</dd>
                    </div>
                    <div>
                      <dt>Способ связи</dt>
                      <dd>{application.contact}</dd>
                    </div>
                    <div>
                      <dt>Точка маршрута</dt>
                      <dd>{application.routeOrigin}</dd>
                    </div>
                    <div>
                      <dt>Бюджет</dt>
                      <dd>{application.budget}</dd>
                    </div>
                  </dl>
                </article>
              ))}
            </div>

            <nav className="pagination" aria-label="Страницы списка заявок">
              <p className="pagination-status">
                Страница {page} из {totalPages}
                <span className="hint"> · всего {total}</span>
              </p>
              <div className="pagination-controls">
                {page > 1 ? (
                  <Link
                    className="button button-secondary"
                    href={pageHref(page - 1, pageSize)}
                  >
                    Назад
                  </Link>
                ) : (
                  <span className="button button-secondary button-disabled">
                    Назад
                  </span>
                )}
                {page < totalPages ? (
                  <Link
                    className="button button-secondary"
                    href={pageHref(page + 1, pageSize)}
                  >
                    Вперёд
                  </Link>
                ) : (
                  <span className="button button-secondary button-disabled">
                    Вперёд
                  </span>
                )}
              </div>
            </nav>
          </>
        )}
      </main>
    </div>
  );
}
