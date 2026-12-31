import { beforeEach, expect, test, vi } from 'vitest'
import { visitLink } from './api.ts'

vi.mock('./env.ts', () => ({ env: { VITE_BACKEND_URL: 'http://api.test' } }))

const fetchMock = vi.fn<typeof fetch>()

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

test('returns the original URL and counts one access', async () => {
  fetchMock.mockImplementation(async () => Response.json({ originalUrl: 'https://example.com' }))

  expect(await visitLink('my-link')).toEqual({ originalUrl: 'https://example.com' })
  expect(fetchMock.mock.calls.map(([url, init]) => [String(url), init?.method])).toEqual([
    ['http://api.test/links/my-link', undefined],
    ['http://api.test/links/my-link/access', 'PATCH'],
  ])
})

test('returns the original URL even when counting fails', async () => {
  fetchMock.mockResolvedValueOnce(Response.json({ originalUrl: 'https://example.com' }))
  fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'))

  expect(await visitLink('my-link')).toEqual({ originalUrl: 'https://example.com' })
})

test('does not count an access to a missing link', async () => {
  fetchMock.mockResolvedValue(new Response('{}', { status: 404 }))

  await expect(visitLink('missing')).rejects.toMatchObject({ status: 404 })
  expect(fetchMock).toHaveBeenCalledTimes(1)
})
