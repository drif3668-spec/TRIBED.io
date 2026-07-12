import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Client } from "@neondatabase/serverless";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const migrationsDir = path.join(__dirname, "..", "migrations");

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set. Add it to .env before running migrations.");
  process.exit(1);
}

async function main() {
  const client = new Client(process.env.DATABASE_URL);
  await client.connect();

  try {
    await client.query(`
      create table if not exists _migrations (
        id serial primary key,
        name text not null unique,
        applied_at timestamptz not null default now()
      )
    `);

    const { rows: appliedRows } = await client.query("select name from _migrations");
    const appliedNames = new Set(appliedRows.map((r) => r.name));

    const files = (await readdir(migrationsDir)).filter((f) => f.endsWith(".sql")).sort();

    let appliedCount = 0;
    for (const file of files) {
      if (appliedNames.has(file)) {
        console.log(`  = ${file} (already applied)`);
        continue;
      }

      const sqlText = await readFile(path.join(migrationsDir, file), "utf8");
      console.log(`  > applying ${file} ...`);

      try {
        await client.query("begin");
        await client.query(sqlText);
        await client.query("insert into _migrations (name) values ($1)", [file]);
        await client.query("commit");
        console.log(`  ✓ ${file}`);
        appliedCount += 1;
      } catch (error) {
        await client.query("rollback");
        throw new Error(`Migration failed at ${file}: ${error instanceof Error ? error.message : String(error)}`);
      }
    }

    console.log(appliedCount === 0 ? "\nDatabase is already up to date." : `\nApplied ${appliedCount} migration(s) successfully.`);
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error("Migration run failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});
