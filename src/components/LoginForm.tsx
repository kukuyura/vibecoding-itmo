"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth-client";

type LoginFormProps = {
  nextPath?: string;
};

export function LoginForm({ nextPath = "/applications" }: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const result = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (result.error) {
        setError(
          result.error.message ??
            "Не удалось войти. Проверьте учебный email и пароль.",
        );
        return;
      }

      router.push(nextPath);
      router.refresh();
    } catch {
      setError("Сеть недоступна или сервер не ответил. Попробуйте ещё раз.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="form-panel" onSubmit={onSubmit} noValidate>
      {error ? (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      ) : null}

      <div className="form-grid">
        <div className="field full">
          <label htmlFor="email">Email</label>
          <p className="hint">Учебная учётка, например parent@ryadom.local</p>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            placeholder="parent@ryadom.local"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </div>

        <div className="field full">
          <label htmlFor="password">Пароль</label>
          <p className="hint">Учебный пароль из README</p>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </div>
      </div>

      <div className="cta-row" style={{ marginTop: "1.25rem" }}>
        <button className="button" type="submit" disabled={submitting}>
          {submitting ? "Входим…" : "Войти"}
        </button>
      </div>
    </form>
  );
}
