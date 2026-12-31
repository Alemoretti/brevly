import { afterAll, beforeEach, expect, test } from 'vitest'
import { app } from '../app.ts'
import { db, sql } from '../db/client.ts'
import { links } from '../db/schema.ts'

const originalUrl = 'https://example.com/page?q=1'

function createLink(shortUrl: string, url = originalUrl) {
  return app.inject({
    method: 'POST',
    url: '/links',
    payload: { originalUrl: url, shortUrl },
  })
}

beforeEach(async () => {
  await db.delete(links)
})

afterAll(async () => {
  await app.close()
  await sql.end()
})

test('creates a link', async () => {
  const response = await createLink('my-link')

  expect(response.statusCode).toBe(201)
  expect(response.json()).toMatchObject({ originalUrl, shortUrl: 'my-link', accessCount: 0 })
})

test.each(['', 'with space', 'a/b', 'ação', 'a?b', 'a'.repeat(65)])(
  'rejects the malformed short URL "%s"',
  async (shortUrl) => {
    expect((await createLink(shortUrl)).statusCode).toBe(400)
  },
)

test.each(['', 'not a url', 'example.com', 'javascript:alert(1)', 'ftp://example.com'])(
  'rejects the invalid original URL "%s"',
  async (url) => {
    expect((await createLink('my-link', url)).statusCode).toBe(400)
  },
)

test('rejects a short URL that already exists', async () => {
  const responses = await Promise.all([createLink('my-link'), createLink('my-link')])

  expect(responses.map((response) => response.statusCode).sort()).toEqual([201, 409])
})

test('lists links from newest to oldest, page by page', async () => {
  for (const shortUrl of ['one', 'two', 'three']) await createLink(shortUrl)

  const first = (await app.inject('/links?pageSize=2')).json()
  expect(first.links.map((link: { shortUrl: string }) => link.shortUrl)).toEqual(['three', 'two'])

  const second = (await app.inject(`/links?pageSize=2&cursor=${first.nextCursor}`)).json()
  expect(second.links.map((link: { shortUrl: string }) => link.shortUrl)).toEqual(['one'])
  expect(second.nextCursor).toBeNull()
})

test('returns the original URL', async () => {
  await createLink('my-link')

  expect((await app.inject('/links/my-link')).json()).toEqual({ originalUrl })
})

test('counts every simultaneous access', async () => {
  await createLink('my-link')

  await Promise.all(
    Array.from({ length: 10 }, () =>
      app.inject({ method: 'PATCH', url: '/links/my-link/access' }),
    ),
  )

  expect((await app.inject('/links')).json().links[0].accessCount).toBe(10)
})

test('deletes a link', async () => {
  await createLink('my-link')

  const response = await app.inject({ method: 'DELETE', url: '/links/my-link' })

  expect(response.statusCode).toBe(204)
  expect((await app.inject('/links/my-link')).statusCode).toBe(404)
})

test.each([
  ['GET', '/links/missing'],
  ['PATCH', '/links/missing/access'],
  ['DELETE', '/links/missing'],
] as const)('%s %s returns 404', async (method, url) => {
  expect((await app.inject({ method, url })).statusCode).toBe(404)
})

test('allows cross-origin DELETE and PATCH', async () => {
  const response = await app.inject({
    method: 'OPTIONS',
    url: '/links/my-link',
    headers: { origin: 'http://localhost:5173', 'access-control-request-method': 'DELETE' },
  })

  expect(response.headers['access-control-allow-origin']).toBe('*')
  expect(response.headers['access-control-allow-methods']).toMatch(/PATCH.*DELETE/)
})
