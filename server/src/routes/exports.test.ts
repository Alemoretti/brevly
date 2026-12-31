import { afterAll, beforeEach, expect, test } from 'vitest'
import { app } from '../app.ts'
import { db, sql } from '../db/client.ts'
import { links } from '../db/schema.ts'

const header = 'URL original,URL encurtada,Acessos,Criado em'

async function exportLinks() {
  const response = await app.inject({ method: 'POST', url: '/links/exports' })
  expect(response.statusCode).toBe(201)
  return response.json().url as string
}

beforeEach(async () => {
  await db.delete(links)
})

afterAll(async () => {
  await app.close()
  await sql.end()
})

test('exports every link to a CSV file with a public URL', async () => {
  const createdAt = new Date('2027-01-01T12:00:00Z')
  await db.insert(links).values([
    { originalUrl: 'https://example.com/a,"b"', shortUrl: 'quoted', accessCount: 7, createdAt },
    ...Array.from({ length: 1200 }, (_, index) => ({
      originalUrl: 'https://example.com',
      shortUrl: `link-${index}`,
    })),
  ])

  const file = await fetch(await exportLinks())
  const lines = (await file.text()).trim().split('\n')

  expect(file.headers.get('content-type')).toContain('text/csv')
  expect(lines[0]).toBe(header)
  expect(lines).toHaveLength(1202)
  expect(lines.at(-1)).toBe('"https://example.com/a,""b""",quoted,7,2027-01-01T12:00:00.000Z')
})

test('generates a unique file name for each export', async () => {
  const urls = await Promise.all([exportLinks(), exportLinks()])

  expect(new Set(urls).size).toBe(2)
  expect((await (await fetch(urls[0])).text()).trim()).toBe(header)
})
