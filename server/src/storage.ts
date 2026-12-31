import type { Readable } from 'node:stream'
import { S3Client } from '@aws-sdk/client-s3'
import { Upload } from '@aws-sdk/lib-storage'
import { env } from './env.ts'

const client = new S3Client({
  region: 'auto',
  endpoint:
    env.CLOUDFLARE_ENDPOINT ??
    `https://${env.CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  forcePathStyle: true,
  credentials: {
    accessKeyId: env.CLOUDFLARE_ACCESS_KEY_ID,
    secretAccessKey: env.CLOUDFLARE_SECRET_ACCESS_KEY,
  },
})

export async function uploadCsv(key: string, body: Readable) {
  await new Upload({
    client,
    params: {
      Bucket: env.CLOUDFLARE_BUCKET,
      Key: key,
      Body: body,
      ContentType: 'text/csv; charset=utf-8',
      ContentDisposition: 'attachment',
    },
  }).done()

  return `${env.CLOUDFLARE_PUBLIC_URL}/${key}`
}
