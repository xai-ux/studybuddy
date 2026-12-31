import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { PGlite } from "@electric-sql/pglite";

async function main() {
  const root = process.cwd();
  const migration = readFileSync(resolve(root, "supabase/migrations/202611150001_init.sql"), "utf8");
  const seed = readFileSync(resolve(root, "supabase/seed.sql"), "utf8");
  const db = new PGlite();
  try {
    await db.exec(`
      create role anon;
      create role authenticated;
      create schema auth;
      create table auth.users (id uuid primary key, raw_user_meta_data jsonb not null default '{}'::jsonb);
      create function auth.uid() returns uuid language sql stable as $$ select null::uuid $$;
    `);
    await db.exec(migration);
    await db.exec(seed);
    await db.exec(seed);

    const counts = await db.query<{
      exams: number; subjects: number; demo_topics: number; questions: number;
      free_resources: number; verified_telegram: number;
    }>(`
      select
        (select count(*)::int from public.exams) as exams,
        (select count(*)::int from public.subjects) as subjects,
        (select count(*)::int from public.exam_topics) as demo_topics,
        (select count(*)::int from public.questions where source='seed') as questions,
        (select count(*)::int from public.free_test_series) as free_resources,
        (select count(*)::int from public.resources where resource_type='telegram' and verified and is_public) as verified_telegram
    `);
    const summary = counts.rows[0];
    if (!summary || summary.demo_topics !== 30 || summary.questions !== 150 || summary.verified_telegram !== 6 || summary.free_resources !== 13) {
      throw new Error(`Unexpected seeded counts: ${JSON.stringify(summary)}`);
    }

    await db.query(`insert into auth.users (id, raw_user_meta_data) values ('11111111-1111-4111-8111-111111111111','{"full_name":"Student A"}'::jsonb), ('22222222-2222-4222-8222-222222222222','{"full_name":"Student B"}'::jsonb)`);
    await db.exec(`create or replace function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$`);
    await db.query("set role authenticated");
    await db.query(`select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',false)`);
    const ownRows = await db.query<{ display_name: string }>("select display_name from public.profiles order by display_name");
    if (ownRows.rows.length !== 1 || ownRows.rows[0]?.display_name !== "Student A") throw new Error("Profile RLS leaked a different student's row.");
    await db.query("reset role");

    await db.query("set role anon");
    const promptRows = await db.query<{ prompt: string }>("select prompt from public.questions limit 1");
    if (promptRows.rows.length !== 1) throw new Error("Anonymous demo questions are not readable.");
    let answerKeyBlocked = false;
    try {
      await db.query("select answer_index from public.questions limit 1");
    } catch {
      answerKeyBlocked = true;
    }
    if (!answerKeyBlocked) throw new Error("Anonymous browser role can read the correct-answer column.");
    await db.query("reset role");

    console.log(`Postgres schema OK: ${summary.exams} exam options, ${summary.subjects} subjects, ${summary.demo_topics} demo topics, ${summary.questions} seed MCQs, ${summary.free_resources} free-test resources, ${summary.verified_telegram} verified public Telegram links. Seed rerun is idempotent; owner RLS and correct-answer column grants passed.`);
  } finally {
    await db.close();
  }
}

void main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
