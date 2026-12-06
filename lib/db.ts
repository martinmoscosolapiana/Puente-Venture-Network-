import "server-only";

/**
 * Puente's database. Production: Postgres on Neon (set DATABASE_URL, e.g. from the Vercel Marketplace).
 * Local: no setup needed, an embedded Postgres (PGlite) is stored in ./.data/puente-db.
 * Both speak the same SQL, so queries are written once.
 */

type Row = Record<string, unknown>;
type Query = (text: string, params?: unknown[]) => Promise<Row[]>;

const SCHEMA = `
create table if not exists startup_edits (
  startup_id text primary key,
  data jsonb not null default '{}',
  manual boolean not null default false,
  updated_at timestamptz not null default now()
);
create table if not exists job_edits (
  job_id text primary key,
  data jsonb not null default '{}',
  manual boolean not null default false,
  updated_at timestamptz not null default now()
);
create table if not exists stories (
  id serial primary key,
  startup_id text not null,
  first_name text not null,
  role text not null,
  category text not null,
  background text,
  quote text not null,
  video_url text,
  published_at date,
  created_at timestamptz not null default now()
);
create table if not exists ambassadors (
  id serial primary key,
  startup_id text not null,
  name text not null,
  role text not null,
  linkedin text,
  email text not null,
  ref_code text unique not null,
  status text not null default 'pending',
  consent_at timestamptz not null,
  created_at timestamptz not null default now()
);
create table if not exists questions (
  id serial primary key,
  startup_id text not null,
  name text,
  email text not null,
  question text not null,
  status text not null default 'pending',
  answer text,
  consent_at timestamptz not null,
  created_at timestamptz not null default now()
);
create table if not exists referral_clicks (
  id serial primary key,
  ref_code text not null,
  job_id text,
  kind text not null,
  created_at timestamptz not null default now()
);
create table if not exists events (
  id serial primary key,
  name text not null,
  props jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create table if not exists fellows_applications (
  id serial primary key,
  kind text not null,
  data jsonb not null,
  status text not null default 'new',
  consent_at timestamptz not null,
  created_at timestamptz not null default now()
);
alter table questions alter column name drop not null;
alter table ambassadors add column if not exists consent_version text;
alter table questions add column if not exists consent_version text;
alter table fellows_applications add column if not exists consent_version text;
`;

const g = globalThis as unknown as { __puenteDb?: Promise<Query> };

async function connect(): Promise<Query> {
  const url = process.env.DATABASE_URL;
  let query: Query;
  if (url) {
    const { neon } = await import("@neondatabase/serverless");
    const sql = neon(url);
    query = async (text, params = []) => (await sql.query(text, params)) as Row[];
    for (const stmt of SCHEMA.split(";").map((s) => s.trim()).filter(Boolean)) await query(stmt);
  } else {
    const { PGlite } = await import("@electric-sql/pglite");
    const { mkdirSync } = await import("node:fs");
    mkdirSync(".data", { recursive: true });
    const db = new PGlite(".data/puente-db");
    await db.exec(SCHEMA);
    query = async (text, params = []) => (await db.query<Row>(text, params)).rows;
  }
  return query;
}

/** Run a parameterised SQL query ($1, $2, …) and get the rows back. */
export async function sql<T = Row>(text: string, params: unknown[] = []): Promise<T[]> {
  g.__puenteDb ??= connect().catch((e) => {
    g.__puenteDb = undefined;
    throw e;
  });
  return (await (await g.__puenteDb)(text, params)) as T[];
}

/** Like sql(), but returns [] instead of throwing, for pages that should still render without a database. */
export async function sqlSafe<T = Row>(text: string, params: unknown[] = []): Promise<T[]> {
  try {
    return await sql<T>(text, params);
  } catch (e) {
    console.error("[db]", (e as Error).message);
    return [];
  }
}
