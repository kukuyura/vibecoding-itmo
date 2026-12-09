import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";

const globalForSqlite = globalThis as unknown as {
  __ryadomSqlite?: Database.Database;
};

export function getDatabasePath(): string {
  const configured = process.env.DATABASE_PATH ?? "./data/applications.db";
  return path.isAbsolute(configured)
    ? configured
    : path.join(process.cwd(), configured);
}

export function getSqlite(): Database.Database {
  if (globalForSqlite.__ryadomSqlite) {
    return globalForSqlite.__ryadomSqlite;
  }

  const dbPath = getDatabasePath();
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });

  const db = new Database(dbPath);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  globalForSqlite.__ryadomSqlite = db;
  return db;
}
