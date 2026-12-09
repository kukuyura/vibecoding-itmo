import { headers } from "next/headers";
import { auth, isUserRole, type SessionUser, type UserRole } from "./auth";
import { ensureAuthReady } from "./seed";

export type AppSession = {
  user: SessionUser & { role: UserRole };
  session: typeof auth.$Infer.Session.session;
};

export async function getAppSession(): Promise<AppSession | null> {
  await ensureAuthReady();
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return null;
  }

  const roleValue = (session.user as SessionUser).role;
  if (!isUserRole(roleValue)) {
    return null;
  }

  return {
    session: session.session,
    user: {
      ...(session.user as SessionUser),
      role: roleValue,
    },
  };
}
