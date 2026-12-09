import fs from "node:fs";
import path from "node:path";
import initSqlJs, { type Database, type SqlJsStatic } from "sql.js";
import type { ApplicationInput } from "./schema";

export type StoredApplication = ApplicationInput & {
  id: number;
  createdAt: string;
};

let sqlPromise: Promise<SqlJsStatic> | null = null;
let dbInstance: Database | null = null;

function getDatabasePath(): string {
  const configured = process.env.DATABASE_PATH ?? "./data/applications.db";
  return path.isAbsolute(configured)
    ? configured
    : path.join(process.cwd(), configured);
}

async function getSql(): Promise<SqlJsStatic> {
  if (!sqlPromise) {
    sqlPromise = initSqlJs({
      locateFile: (file) =>
        path.join(process.cwd(), "node_modules", "sql.js", "dist", file),
    });
  }
  return sqlPromise;
}

function ensureSchema(db: Database): void {
  db.run(`
    CREATE TABLE IF NOT EXISTS applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      child_age TEXT NOT NULL,
      district_or_school TEXT NOT NULL,
      convenient_time TEXT NOT NULL,
      contact TEXT NOT NULL,
      route_origin TEXT NOT NULL,
      budget TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);
}

function persist(db: Database): void {
  const dbPath = getDatabasePath();
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const data = db.export();
  fs.writeFileSync(dbPath, Buffer.from(data));
}

async function getDb(): Promise<Database> {
  if (dbInstance) {
    return dbInstance;
  }

  const SQL = await getSql();
  const dbPath = getDatabasePath();
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });

  if (fs.existsSync(dbPath)) {
    const fileBuffer = fs.readFileSync(dbPath);
    dbInstance = new SQL.Database(fileBuffer);
  } else {
    dbInstance = new SQL.Database();
  }

  ensureSchema(dbInstance);
  persist(dbInstance);
  return dbInstance;
}

export async function insertApplication(
  input: ApplicationInput,
): Promise<StoredApplication> {
  const db = await getDb();
  db.run(
    `INSERT INTO applications
      (child_age, district_or_school, convenient_time, contact, route_origin, budget)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      input.childAge,
      input.districtOrSchool,
      input.convenientTime,
      input.contact,
      input.routeOrigin,
      input.budget,
    ],
  );

  const idResult = db.exec("SELECT last_insert_rowid() AS id");
  const id = Number(idResult[0]?.values[0]?.[0] ?? 0);

  const rowResult = db.exec(
    `SELECT id, child_age, district_or_school, convenient_time, contact,
            route_origin, budget, created_at
     FROM applications WHERE id = ${id}`,
  );
  // Запись остаётся в памяти процесса до перезапуска;
  // на диск после INSERT пока не сбрасываем.

  const row = rowResult[0]?.values[0];
  if (!row) {
    throw new Error("Не удалось сохранить заявку");
  }

  return {
    id: Number(row[0]),
    childAge: String(row[1]),
    districtOrSchool: String(row[2]),
    convenientTime: String(row[3]),
    contact: String(row[4]),
    routeOrigin: String(row[5]),
    budget: String(row[6]),
    createdAt: String(row[7]),
  };
}

export function getDatabaseFilePath(): string {
  return getDatabasePath();
}
