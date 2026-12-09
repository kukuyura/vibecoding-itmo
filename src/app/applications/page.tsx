import Link from "next/link";
import { redirect } from "next/navigation";
import { SessionActions } from "@/components/SessionActions";
import {
  listAllApplications,
  listApplicationsForOwner,
  type StoredApplication,
} from "@/lib/db";
import { ensureAuthReady } from "@/lib/seed";
import { getAppSession } from "@/lib/session";

export default async function ApplicationsPage() {
  await ensureAuthReady();
  const session = await getAppSession();

  if (!session) {
    redirect("/login?next=/applications");
  }

  const applications: StoredApplication[] =
    session.user.role === "staff"
      ? listAllApplications()
      : listApplicationsForOwner(session.user.id);

  const title =
    session.user.role === "staff" ? "Входящие заявки" : "Мои заявки";
  const lead =
    session.user.role === "staff"
      ? "Сотрудник видит все заявки родителей."
      : "Родитель видит только заявки, которые оставил сам.";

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

        {applications.length === 0 ? (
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
        )}
      </main>
    </div>
  );
}
