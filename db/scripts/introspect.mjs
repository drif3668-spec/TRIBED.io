import { Client } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set. Add it to .env before running this script.");
  process.exit(1);
}

const client = new Client(process.env.DATABASE_URL);
await client.connect();

try {
  const { rows: tables } = await client.query(`
    select table_name
    from information_schema.tables
    where table_schema = 'public' and table_type = 'BASE TABLE'
    order by table_name
  `);

  console.log("TABLES:", tables.map((t) => t.table_name));

  for (const t of tables) {
    const { rows: cols } = await client.query(
      `select column_name, data_type, is_nullable, column_default
       from information_schema.columns
       where table_schema = 'public' and table_name = $1
       order by ordinal_position`,
      [t.table_name]
    );
    console.log(`\n--- ${t.table_name} ---`);
    for (const c of cols) {
      console.log(`  ${c.column_name} : ${c.data_type} nullable=${c.is_nullable} default=${c.column_default ?? ""}`);
    }
    const { rows: countRows } = await client.query(`select count(*)::int as n from "${t.table_name}"`);
    console.log(`  rowCount=${countRows[0].n}`);
  }

  const { rows: indexes } = await client.query(`
    select tablename, indexname, indexdef
    from pg_indexes
    where schemaname = 'public'
    order by tablename, indexname
  `);
  console.log("\nINDEXES:");
  for (const i of indexes) {
    console.log(`  [${i.tablename}] ${i.indexname}: ${i.indexdef}`);
  }

  const { rows: dbInfo } = await client.query(`select current_database() as db, version() as ver`);
  console.log("\nDB:", dbInfo[0].db);
  console.log("VERSION:", dbInfo[0].ver);
} finally {
  await client.end();
}
