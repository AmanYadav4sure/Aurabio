import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";

import { splitStatements } from "../scripts/migrate.mjs";

const migration = readFileSync(
  path.join(process.cwd(), "db", "migrations", "0001_init.sql"),
  "utf8",
);

test("semicolons inside strings and comments do not split statements", () => {
  const script = `
    -- a comment; with a semicolon
    insert into t (value) values ('a;b');
    /* block; comment */
    update t set value = 'it''s; fine' where id = 1;
  `;

  const statements = splitStatements(script);
  assert.equal(statements.length, 2);
  assert.match(statements[0], /a;b/);
  assert.match(statements[1], /it''s; fine/);
});

test("the initial migration creates every table from the spec", () => {
  const statements = splitStatements(migration);
  const tables = statements
    .map((statement) => /create table if not exists (\w+)/i.exec(statement))
    .filter(Boolean)
    .map((match) => match[1]);

  assert.deepEqual(tables, [
    "profiles",
    "profile_sections",
    "social_links",
    "profile_themes",
    "profile_widgets",
    "profile_domains",
    "profile_analytics",
    "integrations",
    "media_assets",
  ]);
});

test("cascade deletes keep account deletion free of orphans", () => {
  const cascadeLines = migration
    .split("\n")
    .filter((line) => line.includes("references profiles (id)"));

  assert.equal(cascadeLines.length, 8);
  for (const line of cascadeLines) {
    assert.match(line, /on delete cascade/);
  }
});

test("usernames are unique regardless of case", () => {
  assert.match(migration, /profiles_username_key[\s\S]*lower\(username\)/);
});
