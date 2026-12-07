#!/usr/bin/env node
/**
 * Applies the SQL files in db/migrations in filename order.
 *
 *   npm run db:migrate          apply pending migrations
 *   npm run db:migrate -- --dry print the statements without touching the database
 *
 * Reads DATABASE_URL from the environment, then from .env.local / .env.
 * Applied versions are recorded in schema_migrations so runs are idempotent.
 */
import { readdir, readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";

import { neon } from "@neondatabase/serverless";

const root = process.cwd();
const migrationsDir = path.join(root, "db", "migrations");
const dryRun = process.argv.includes("--dry");

function loadEnvFile(file) {
  const full = path.join(root, file);
  if (!existsSync(full)) return;

  const contents = readFileSync(full, "utf8");
  for (const line of contents.split(/\r?\n/)) {
    const match = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
    if (!match) continue;
    const [, key, raw] = match;
    if (process.env[key]) continue;
    process.env[key] = raw.replace(/^["']|["']$/g, "");
  }
}

/**
 * Splits a SQL script on statement boundaries, ignoring semicolons inside
 * strings, quoted identifiers, dollar-quoted bodies and comments.
 */
export function splitStatements(sql) {
  const statements = [];
  let current = "";
  let i = 0;

  while (i < sql.length) {
    const char = sql[i];
    const next = sql[i + 1];

    if (char === "-" && next === "-") {
      const end = sql.indexOf("\n", i);
      const stop = end === -1 ? sql.length : end + 1;
      current += sql.slice(i, stop);
      i = stop;
      continue;
    }

    if (char === "/" && next === "*") {
      const end = sql.indexOf("*/", i + 2);
      const stop = end === -1 ? sql.length : end + 2;
      current += sql.slice(i, stop);
      i = stop;
      continue;
    }

    if (char === "'" || char === '"') {
      const quote = char;
      let j = i + 1;
      while (j < sql.length) {
        if (sql[j] === quote) {
          if (sql[j + 1] === quote) {
            j += 2;
            continue;
          }
          j += 1;
          break;
        }
        j += 1;
      }
      current += sql.slice(i, j);
      i = j;
      continue;
    }

    if (char === "$") {
      const tag = /^\$[a-zA-Z_]*\$/.exec(sql.slice(i));
      if (tag) {
        const end = sql.indexOf(tag[0], i + tag[0].length);
        const stop = end === -1 ? sql.length : end + tag[0].length;
        current += sql.slice(i, stop);
        i = stop;
        continue;
      }
    }

    if (char === ";") {
      if (current.trim()) statements.push(current.trim());
      current = "";
      i += 1;
      continue;
    }

    current += char;
    i += 1;
  }

  if (current.trim()) statements.push(current.trim());
  return statements;
}

async function main() {
  loadEnvFile(".env.local");
  loadEnvFile(".env");

  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error(
      "DATABASE_URL is not set. Add it to .env.local before running migrations.",
    );
    process.exitCode = 1;
    return;
  }

  const files = (await readdir(migrationsDir))
    .filter((file) => file.endsWith(".sql"))
    .sort();

  if (files.length === 0) {
    console.log("No migration files found in db/migrations.");
    return;
  }

  const sql = neon(url);

  if (!dryRun) {
    await sql.query(
      "create table if not exists schema_migrations (version text primary key, checksum text not null, applied_at timestamptz not null default now())",
    );
  }

  const applied = dryRun
    ? []
    : await sql.query("select version from schema_migrations");

  const appliedVersions = new Set(applied.map((row) => row.version));

  for (const file of files) {
    if (appliedVersions.has(file)) {
      console.log(`skip    ${file} (already applied)`);
      continue;
    }

    const body = await readFile(path.join(migrationsDir, file), "utf8");
    const statements = splitStatements(body);

    if (dryRun) {
      console.log(`\n--- ${file} (${statements.length} statements)`);
      for (const statement of statements) console.log(`${statement};`);
      continue;
    }

    try {
      for (const statement of statements) {
        await sql.query(statement);
      }
      await sql.query(
        "insert into schema_migrations (version, checksum) values ($1, $2)",
        [file, createHash("sha256").update(body).digest("hex")],
      );
      console.log(`applied ${file} (${statements.length} statements)`);
    } catch (error) {
      console.error(`failed  ${file}: ${error.message}`);
      process.exitCode = 1;
      return;
    }
  }
}

const invokedDirectly = process.argv[1]?.replace(/\\/g, "/").endsWith("scripts/migrate.mjs");

if (invokedDirectly) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
