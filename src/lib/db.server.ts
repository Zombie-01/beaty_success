import mysql from "mysql2/promise";

// cPanel MySQL. Set DB_HOST (default localhost), DB_NAME, DB_USER, DB_PASSWORD
// as environment variables in cPanel → Setup Node.js App.
let pool: mysql.Pool | undefined;

export function db() {
  pool ??= mysql.createPool({
    host: process.env["DB_HOST"] || "localhost",
    database: process.env["DB_NAME"] ?? "",
    user: process.env["DB_USER"] ?? "",
    password: process.env["DB_PASSWORD"] ?? "",
    connectionLimit: 5,
    charset: "utf8mb4",
  });
  return pool;
}

// /brief uploads are stored on the server's disk (Passenger runs with cwd = app root).
export function uploadDir() {
  return process.env["UPLOAD_DIR"] || `${process.cwd()}/uploads`;
}

/** MariaDB returns JSON/LONGTEXT columns as strings; MySQL 8 returns parsed JSON. */
export function json<T>(v: unknown, fallback: T): T {
  if (typeof v !== "string") return (v as T) ?? fallback;
  try {
    return JSON.parse(v) as T;
  } catch {
    return fallback;
  }
}
