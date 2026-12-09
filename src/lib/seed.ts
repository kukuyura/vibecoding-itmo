import { getMigrations } from "better-auth/db/migration";
import { auth, type UserRole } from "./auth";
import { ensureApplicationsSchema } from "./db";
import { getSqlite } from "./sqlite";

type SeedAccount = {
  email: string;
  password: string;
  name: string;
  role: UserRole;
};

const SEED_ACCOUNTS: SeedAccount[] = [
  {
    email: "parent@ryadom.local",
    password: "Uchebny-roditel",
    name: "Учебный родитель",
    role: "parent",
  },
  {
    email: "team@ryadom.local",
    password: "Uchebny-sotrudnik",
    name: "Учебный сотрудник",
    role: "staff",
  },
];

const globalForSeed = globalThis as unknown as {
  __ryadomSeedPromise?: Promise<void>;
};

async function ensureAuthSchema(): Promise<void> {
  const { runMigrations } = await getMigrations(auth.options);
  await runMigrations();
}

async function ensureSeedUser(account: SeedAccount): Promise<void> {
  const db = getSqlite();
  const existing = db
    .prepare(`SELECT id, role FROM user WHERE email = ?`)
    .get(account.email) as { id: string; role: string | null } | undefined;

  if (!existing) {
    await auth.api.signUpEmail({
      body: {
        email: account.email,
        password: account.password,
        name: account.name,
      },
    });
  }

  db.prepare(`UPDATE user SET role = ? WHERE email = ?`).run(
    account.role,
    account.email,
  );
}

export async function ensureAuthReady(): Promise<void> {
  if (!globalForSeed.__ryadomSeedPromise) {
    globalForSeed.__ryadomSeedPromise = (async () => {
      ensureApplicationsSchema();
      await ensureAuthSchema();
      for (const account of SEED_ACCOUNTS) {
        await ensureSeedUser(account);
      }
    })().catch((error) => {
      globalForSeed.__ryadomSeedPromise = undefined;
      throw error;
    });
  }

  await globalForSeed.__ryadomSeedPromise;
}
