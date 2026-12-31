import cors from '@fastify/cors'
import fastify from 'fastify'
import { serializerCompiler, validatorCompiler } from 'fastify-type-provider-zod'
import { exportsRoutes } from './routes/exports.ts'
import { linksRoutes } from './routes/links.ts'

export const app = fastify({ logger: process.env.NODE_ENV !== 'test' })

app.setValidatorCompiler(validatorCompiler)
app.setSerializerCompiler(serializerCompiler)

app.register(cors, { origin: '*', methods: ['GET', 'POST', 'PATCH', 'DELETE'] })

app.get('/health', async () => ({ status: 'ok' }))
app.register(linksRoutes)
app.register(exportsRoutes)
