import { drizzle } from 'drizzle-orm/postgres-js'
import { migrate } from 'drizzle-orm/postgres-js/migrator'
import postgres from 'postgres'
import type { TestProject } from 'vitest/node'

export default async function setup(project: TestProject) {
  const url = new URL(project.config.env.DATABASE_URL!)
  const database = url.pathname.slice(1)

  const admin = postgres(new URL('/postgres', url).href, { max: 1 })
  const [existing] = await admin`select 1 from pg_database where datname = ${database}`
  if (!existing) await admin`create database ${admin(database)}`
  await admin.end()

  const sql = postgres(url.href, { max: 1, onnotice: () => {} })
  await migrate(drizzle(sql), { migrationsFolder: 'drizzle' })
  await sql.end()
}
