"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";

type SessionActionsProps = {
  email?: string | null;
  role?: string | null;
};

export function SessionActions({ email, role }: SessionActionsProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function onSignOut() {
    setBusy(true);
    try {
      await authClient.signOut();
      router.push("/");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  if (!email) {
    return (
      <div className="nav-actions">
        <Link className="text-link" href="/login">
          Войти
        </Link>
        <Link className="text-link" href="/applications">
          Заявки
        </Link>
      </div>
    );
  }

  return (
    <div className="nav-actions">
      <span className="session-chip">
        {email}
        {role ? ` · ${role}` : ""}
      </span>
      <Link className="text-link" href="/applications">
        Заявки
      </Link>
      <button
        className="text-link button-link"
        type="button"
        onClick={onSignOut}
        disabled={busy}
      >
        {busy ? "Выходим…" : "Выйти"}
      </button>
    </div>
  );
}
