import fastify from 'fastify'

export const app = fastify({ logger: true })

app.get('/health', async () => ({ status: 'ok' }))
