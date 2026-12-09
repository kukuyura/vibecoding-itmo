import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/LoginForm";
import { getAppSession } from "@/lib/session";

type LoginPageProps = {
  searchParams: Promise<{ next?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const nextPath =
    params.next && params.next.startsWith("/") ? params.next : "/applications";

  const session = await getAppSession();
  if (session) {
    redirect(nextPath);
  }

  return (
    <div className="site-shell">
      <header className="site-header">
        <Link className="brand" href="/">
          Ря<span>дом</span>
        </Link>
        <p className="header-note">Вход для родителя и сотрудника</p>
      </header>

      <main className="section narrow">
        <div className="section-head">
          <h1>Вход</h1>
          <p>
            Email и пароль учебных учёток. Сессией управляет Better Auth (cookie
            библиотеки, без самописных токенов).
          </p>
        </div>

        <LoginForm nextPath={nextPath} />

        <div className="account-hints">
          <p>
            <strong>Родитель:</strong> parent@ryadom.local / Uchebny-roditel
          </p>
          <p>
            <strong>Сотрудник:</strong> team@ryadom.local / Uchebny-sotrudnik
          </p>
        </div>
      </main>
    </div>
  );
}
