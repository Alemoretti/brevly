import { z } from 'zod'

export const linkSchema = z.object({
  originalUrl: z
    .string()
    .trim()
    .transform((url) => (/^[a-z]+:\/\//i.test(url) ? url : `https://${url}`))
    .pipe(z.httpUrl('Informe uma URL válida.').max(2048, 'Use no máximo 2048 caracteres.')),
  shortUrl: z
    .string()
    .trim()
    .transform((url) => url.replace(/^(https?:\/\/)?brev\.ly\//i, ''))
    .pipe(
      z
        .string()
        .max(64, 'Use no máximo 64 caracteres.')
        .regex(/^[A-Za-z0-9_-]+$/, 'Use apenas letras sem acento, números, - e _.'),
    ),
})
