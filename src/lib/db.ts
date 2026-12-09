import type { ApplicationInput } from "./schema";
import { getSqlite } from "./sqlite";

export type StoredApplication = ApplicationInput & {
  id: number;
  ownerId: string;
  createdAt: string;
};

let schemaReady = false;

export function ensureApplicationsSchema(): void {
  if (schemaReady) {
    return;
  }

  const db = getSqlite();
  db.exec(`
    CREATE TABLE IF NOT EXISTS applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      owner_id TEXT NOT NULL,
      child_age TEXT NOT NULL,
      district_or_school TEXT NOT NULL,
      convenient_time TEXT NOT NULL,
      contact TEXT NOT NULL,
      route_origin TEXT NOT NULL,
      budget TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);

  const columns = db
    .prepare(`PRAGMA table_info(applications)`)
    .all() as Array<{ name: string }>;
  const hasOwnerId = columns.some((column) => column.name === "owner_id");

  if (!hasOwnerId) {
    db.exec(`ALTER TABLE applications ADD COLUMN owner_id TEXT`);
  }

  schemaReady = true;
}

function mapRow(row: {
  id: number;
  owner_id: string;
  child_age: string;
  district_or_school: string;
  convenient_time: string;
  contact: string;
  route_origin: string;
  budget: string;
  created_at: string;
}): StoredApplication {
  return {
    id: row.id,
    ownerId: row.owner_id,
    childAge: row.child_age,
    districtOrSchool: row.district_or_school,
    convenientTime: row.convenient_time,
    contact: row.contact,
    routeOrigin: row.route_origin,
    budget: row.budget,
    createdAt: row.created_at,
  };
}

export function insertApplication(
  input: ApplicationInput,
  ownerId: string,
): StoredApplication {
  ensureApplicationsSchema();
  const db = getSqlite();

  const result = db
    .prepare(
      `INSERT INTO applications
        (owner_id, child_age, district_or_school, convenient_time, contact, route_origin, budget)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      ownerId,
      input.childAge,
      input.districtOrSchool,
      input.convenientTime,
      input.contact,
      input.routeOrigin,
      input.budget,
    );

  const row = db
    .prepare(
      `SELECT id, owner_id, child_age, district_or_school, convenient_time, contact,
              route_origin, budget, created_at
       FROM applications WHERE id = ?`,
    )
    .get(Number(result.lastInsertRowid)) as
    | {
        id: number;
        owner_id: string;
        child_age: string;
        district_or_school: string;
        convenient_time: string;
        contact: string;
        route_origin: string;
        budget: string;
        created_at: string;
      }
    | undefined;

  if (!row) {
    throw new Error("Не удалось сохранить заявку");
  }

  return mapRow(row);
}

export function listApplicationsForOwner(ownerId: string): StoredApplication[] {
  ensureApplicationsSchema();
  const db = getSqlite();
  const rows = db
    .prepare(
      `SELECT id, owner_id, child_age, district_or_school, convenient_time, contact,
              route_origin, budget, created_at
       FROM applications
       WHERE owner_id = ?
       ORDER BY id DESC`,
    )
    .all(ownerId) as Array<{
    id: number;
    owner_id: string;
    child_age: string;
    district_or_school: string;
    convenient_time: string;
    contact: string;
    route_origin: string;
    budget: string;
    created_at: string;
  }>;

  return rows.map(mapRow);
}

export function listAllApplications(): StoredApplication[] {
  ensureApplicationsSchema();
  const db = getSqlite();
  const rows = db
    .prepare(
      `SELECT id, owner_id, child_age, district_or_school, convenient_time, contact,
              route_origin, budget, created_at
       FROM applications
       ORDER BY id DESC`,
    )
    .all() as Array<{
    id: number;
    owner_id: string;
    child_age: string;
    district_or_school: string;
    convenient_time: string;
    contact: string;
    route_origin: string;
    budget: string;
    created_at: string;
  }>;

  return rows.map(mapRow);
}

export { getDatabasePath as getDatabaseFilePath } from "./sqlite";
