import { desc, eq, lt, sql } from 'drizzle-orm'
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'
import { db } from '../db/client.ts'
import { links } from '../db/schema.ts'

const linkSchema = z.object({
  id: z.number(),
  originalUrl: z.string(),
  shortUrl: z.string(),
  accessCount: z.number(),
  createdAt: z.date(),
})

const errorSchema = z.object({ message: z.string() })

const shortUrlParams = z.object({ shortUrl: z.string() })

const notFound = { message: 'Link not found' }

export const linksRoutes: FastifyPluginAsyncZod = async (app) => {
  app.post(
    '/links',
    {
      schema: {
        body: z.object({
          originalUrl: z.httpUrl().max(2048),
          shortUrl: z
            .string()
            .max(64)
            .regex(/^[A-Za-z0-9_-]+$/, 'Use only letters, numbers, hyphens and underscores'),
        }),
        response: { 201: linkSchema, 409: errorSchema },
      },
    },
    async (request, reply) => {
      const [link] = await db
        .insert(links)
        .values(request.body)
        .onConflictDoNothing({ target: links.shortUrl })
        .returning()

      if (!link) {
        return reply.status(409).send({ message: 'Short URL already exists' })
      }

      return reply.status(201).send(link)
    },
  )

  app.get(
    '/links',
    {
      schema: {
        querystring: z.object({
          cursor: z.coerce.number().int().positive().optional(),
          pageSize: z.coerce.number().int().min(1).max(100).default(20),
        }),
        response: {
          200: z.object({
            links: z.array(linkSchema),
            nextCursor: z.number().nullable(),
          }),
        },
      },
    },
    async (request) => {
      const { cursor, pageSize } = request.query

      // The extra row tells whether there is a next page.
      const rows = await db
        .select()
        .from(links)
        .where(cursor ? lt(links.id, cursor) : undefined)
        .orderBy(desc(links.id))
        .limit(pageSize + 1)

      const page = rows.slice(0, pageSize)

      return {
        links: page,
        nextCursor: rows.length > pageSize ? page[page.length - 1].id : null,
      }
    },
  )

  app.get(
    '/links/:shortUrl',
    {
      schema: {
        params: shortUrlParams,
        response: { 200: z.object({ originalUrl: z.string() }), 404: errorSchema },
      },
    },
    async (request, reply) => {
      const [link] = await db
        .select({ originalUrl: links.originalUrl })
        .from(links)
        .where(eq(links.shortUrl, request.params.shortUrl))

      return link ?? reply.status(404).send(notFound)
    },
  )

  app.patch(
    '/links/:shortUrl/access',
    {
      schema: {
        params: shortUrlParams,
        response: { 200: z.object({ accessCount: z.number() }), 404: errorSchema },
      },
    },
    async (request, reply) => {
      const [link] = await db
        .update(links)
        .set({ accessCount: sql`${links.accessCount} + 1` })
        .where(eq(links.shortUrl, request.params.shortUrl))
        .returning({ accessCount: links.accessCount })

      return link ?? reply.status(404).send(notFound)
    },
  )

  app.delete(
    '/links/:shortUrl',
    {
      schema: {
        params: shortUrlParams,
        response: { 204: z.null(), 404: errorSchema },
      },
    },
    async (request, reply) => {
      const [link] = await db
        .delete(links)
        .where(eq(links.shortUrl, request.params.shortUrl))
        .returning({ id: links.id })

      if (!link) {
        return reply.status(404).send(notFound)
      }

      return reply.status(204).send(null)
    },
  )
}
