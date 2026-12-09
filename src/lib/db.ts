import type { ApplicationInput } from "./schema";
import { getSqlite } from "./sqlite";

export type StoredApplication = ApplicationInput & {
  id: number;
  ownerId: string;
  createdAt: string;
};

export type ApplicationsPage = {
  applications: StoredApplication[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

export const DEFAULT_PAGE_SIZE = 10;
export const MAX_PAGE_SIZE = 50;

type ApplicationRow = {
  id: number;
  owner_id: string;
  child_age: string;
  district_or_school: string;
  convenient_time: string;
  contact: string;
  route_origin: string;
  budget: string;
  created_at: string;
};

let schemaReady = false;

export function normalizePagination(
  pageInput: number,
  pageSizeInput: number,
): { page: number; pageSize: number } {
  const page =
    Number.isFinite(pageInput) && pageInput >= 1 ? Math.floor(pageInput) : 1;
  const rawSize =
    Number.isFinite(pageSizeInput) && pageSizeInput >= 1
      ? Math.floor(pageSizeInput)
      : DEFAULT_PAGE_SIZE;
  const pageSize = Math.min(MAX_PAGE_SIZE, Math.max(1, rawSize));
  return { page, pageSize };
}

function buildPageResult(
  applications: StoredApplication[],
  page: number,
  pageSize: number,
  total: number,
): ApplicationsPage {
  const totalPages = total === 0 ? 1 : Math.ceil(total / pageSize);
  const safePage = Math.min(page, totalPages);
  return {
    applications,
    page: safePage,
    pageSize,
    total,
    totalPages,
  };
}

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

function mapRow(row: ApplicationRow): StoredApplication {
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

const SELECT_APPLICATION_COLUMNS = `id, owner_id, child_age, district_or_school, convenient_time, contact,
              route_origin, budget, created_at`;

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
      `SELECT ${SELECT_APPLICATION_COLUMNS}
       FROM applications WHERE id = ?`,
    )
    .get(Number(result.lastInsertRowid)) as ApplicationRow | undefined;

  if (!row) {
    throw new Error("Не удалось сохранить заявку");
  }

  return mapRow(row);
}

export function listApplicationsForOwner(
  ownerId: string,
  pageInput = 1,
  pageSizeInput = DEFAULT_PAGE_SIZE,
): ApplicationsPage {
  ensureApplicationsSchema();
  const db = getSqlite();
  const { page: requestedPage, pageSize } = normalizePagination(
    pageInput,
    pageSizeInput,
  );

  const totalRow = db
    .prepare(`SELECT COUNT(*) AS count FROM applications WHERE owner_id = ?`)
    .get(ownerId) as { count: number };
  const total = Number(totalRow.count);
  const totalPages = total === 0 ? 1 : Math.ceil(total / pageSize);
  const page = Math.min(requestedPage, totalPages);
  const offset = (page - 1) * pageSize;

  const rows = db
    .prepare(
      `SELECT ${SELECT_APPLICATION_COLUMNS}
       FROM applications
       WHERE owner_id = ?
       ORDER BY id DESC
       LIMIT ? OFFSET ?`,
    )
    .all(ownerId, pageSize, offset) as ApplicationRow[];

  return buildPageResult(rows.map(mapRow), page, pageSize, total);
}

export function listAllApplications(
  pageInput = 1,
  pageSizeInput = DEFAULT_PAGE_SIZE,
): ApplicationsPage {
  ensureApplicationsSchema();
  const db = getSqlite();
  const { page: requestedPage, pageSize } = normalizePagination(
    pageInput,
    pageSizeInput,
  );

  const totalRow = db
    .prepare(`SELECT COUNT(*) AS count FROM applications`)
    .get() as { count: number };
  const total = Number(totalRow.count);
  const totalPages = total === 0 ? 1 : Math.ceil(total / pageSize);
  const page = Math.min(requestedPage, totalPages);
  const offset = (page - 1) * pageSize;

  const rows = db
    .prepare(
      `SELECT ${SELECT_APPLICATION_COLUMNS}
       FROM applications
       ORDER BY id DESC
       LIMIT ? OFFSET ?`,
    )
    .all(pageSize, offset) as ApplicationRow[];

  return buildPageResult(rows.map(mapRow), page, pageSize, total);
}

export { getDatabasePath as getDatabaseFilePath } from "./sqlite";
