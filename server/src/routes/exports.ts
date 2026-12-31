import { randomUUID } from 'node:crypto'
import { pipeline } from 'node:stream/promises'
import { stringify } from 'csv-stringify'
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'
import { sql } from '../db/client.ts'
import { uploadCsv } from '../storage.ts'

async function* readLinks() {
  const batches = sql`
    select original_url, short_url, access_count, created_at
    from links
    order by id desc
  `.cursor(500)

  for await (const batch of batches) {
    for (const link of batch) {
      yield [
        link.original_url,
        link.short_url,
        link.access_count,
        new Date(link.created_at).toISOString(),
      ]
    }
  }
}

export const exportsRoutes: FastifyPluginAsyncZod = async (app) => {
  app.post(
    '/links/exports',
    { schema: { response: { 201: z.object({ url: z.string() }) } } },
    async (_request, reply) => {
      const csv = stringify({
        header: true,
        columns: ['URL original', 'URL encurtada', 'Acessos', 'Criado em'],
      })

      try {
        const [url] = await Promise.all([
          uploadCsv(`exports/links-${randomUUID()}.csv`, csv),
          pipeline(readLinks, csv),
        ])

        return reply.status(201).send({ url })
      } catch (error) {
        // Stops the query when the upload fails, releasing the connection.
        csv.destroy()
        throw error
      }
    },
  )
}
