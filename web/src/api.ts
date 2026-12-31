import { env } from './env.ts'

export type Link = {
  id: number
  originalUrl: string
  shortUrl: string
  accessCount: number
  createdAt: string
}

export type LinksPage = { links: Link[]; nextCursor: number | null }

export class ApiError extends Error {
  status: number

  constructor(status: number) {
    super(`Request failed with status ${status}`)
    this.status = status
  }
}

async function request(path: string, init?: RequestInit) {
  const response = await fetch(new URL(path, env.VITE_BACKEND_URL), init)
  if (!response.ok) throw new ApiError(response.status)
  return response
}

export async function listLinks(cursor: number | null): Promise<LinksPage> {
  const response = await request(cursor ? `/links?cursor=${cursor}` : '/links')
  return response.json()
}

export async function createLink(link: Pick<Link, 'originalUrl' | 'shortUrl'>) {
  await request('/links', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(link),
  })
}

export async function deleteLink(shortUrl: string) {
  await request(`/links/${encodeURIComponent(shortUrl)}`, { method: 'DELETE' })
}

export async function exportLinks(): Promise<{ url: string }> {
  const response = await request('/links/exports', { method: 'POST' })
  return response.json()
}

/** Counts the access and returns the URL to open. */
export async function visitLink(shortUrl: string): Promise<{ originalUrl: string }> {
  const path = `/links/${encodeURIComponent(shortUrl)}`
  const link = await (await request(path)).json()

  // A counting failure must not stop the visitor from reaching the link.
  await request(`${path}/access`, { method: 'PATCH' }).catch(console.error)

  return link
}
