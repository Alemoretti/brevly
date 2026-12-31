# Brev.ly

Brev.ly is a full-stack URL shortener. Create short, memorable links, share them, and track how many times each one is accessed.

## Features

- Create links with a custom short URL
- List, copy and delete links
- Redirect visitors to the original URL and count each access
- Export all links as a CSV report served through a CDN
- Responsive layout for desktop and mobile

## Tech stack

- **Server:** Node.js, TypeScript, Fastify, Drizzle ORM, PostgreSQL
- **Web:** React, Vite, TypeScript, Tailwind CSS, React Query
- **Infrastructure:** Docker, Cloudflare R2

## Project structure

- `server/`: REST API, database migrations and Dockerfile
- `web/`: React single-page application

## Getting started

The only requirement is [Docker](https://docs.docker.com/get-docker/) with Docker Compose.

```bash
git clone https://github.com/Alemoretti/brevly.git
cd brevly
docker compose up --build
```

Database migrations run automatically when the server starts. The API runs at http://localhost:3333.

### Running the server without Docker

Requires Node.js 24 or later. PostgreSQL still runs in Docker, on port 5433.

```bash
docker compose up -d postgres
cd server
cp .env.example .env
npm install
npm run db:migrate
npm run dev
```

### Tests

The tests use a separate `brevly_test` database, created automatically. With PostgreSQL running:

```bash
cd server
npm test
```

## API

| Method | Route | Description |
| --- | --- | --- |
| `POST` | `/links` | Create a link from `originalUrl` and `shortUrl` |
| `GET` | `/links` | List links, newest first (`cursor` and `pageSize` query params) |
| `GET` | `/links/:shortUrl` | Get the original URL |
| `PATCH` | `/links/:shortUrl/access` | Increment the access count |
| `DELETE` | `/links/:shortUrl` | Delete a link |

`shortUrl` is only the custom part of the address, such as `my-link`. It accepts letters, numbers, hyphens and underscores.

## Status

Work in progress: the CSV report and the web application are next.
