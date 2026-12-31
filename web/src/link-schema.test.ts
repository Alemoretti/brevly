import { expect, test } from 'vitest'
import { linkSchema } from './link-schema.ts'

test.each([
  ['www.exemplo.com.br', 'https://www.exemplo.com.br'],
  ['exemplo.com:8080/a?b=c', 'https://exemplo.com:8080/a?b=c'],
  [' http://exemplo.com ', 'http://exemplo.com'],
])('normalizes the original URL "%s"', (originalUrl, expected) => {
  expect(linkSchema.parse({ originalUrl, shortUrl: 'a' }).originalUrl).toBe(expected)
})

test.each(['', 'exemplo', 'a b.com', 'javascript:alert(1)', 'ftp://exemplo.com'])(
  'rejects the original URL "%s"',
  (originalUrl) => {
    expect(linkSchema.safeParse({ originalUrl, shortUrl: 'a' }).success).toBe(false)
  },
)

test.each(['Meu-Link_1', 'brev.ly/Meu-Link_1', 'https://brev.ly/Meu-Link_1'])(
  'accepts the short URL "%s"',
  (shortUrl) => {
    expect(linkSchema.parse({ originalUrl: 'exemplo.com', shortUrl }).shortUrl).toBe('Meu-Link_1')
  },
)

test.each(['', 'brev.ly/', 'com espaço', 'a/b', 'ação', 'a'.repeat(65)])(
  'rejects the short URL "%s"',
  (shortUrl) => {
    expect(linkSchema.safeParse({ originalUrl: 'exemplo.com', shortUrl }).success).toBe(false)
  },
)
