import { app } from './app.ts'
import { env } from './env.ts'

await app.listen({ port: env.PORT, host: '0.0.0.0' })
