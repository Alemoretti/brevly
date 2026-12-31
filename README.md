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
- **Web:** React, Vite, TypeScript, Tailwind CSS, React Query, React Hook Form, Zod
- **Infrastructure:** Docker, Cloudflare R2

## Project structure

- `server/`: REST API, database migrations and Dockerfile
- `web/`: React single-page application and Dockerfile
- `docker-compose.yml`: the whole application, with the database and a local storage

## Getting started

The only requirement is [Docker](https://docs.docker.com/get-docker/) with Docker Compose.

These ports must be free on your machine:

| Port | Used by |
| --- | --- |
| 5173 | Web application |
| 3333 | API |
| 5433 | PostgreSQL |
| 9090 | Local storage for CSV reports |

```bash
git clone https://github.com/Alemoretti/brevly.git
cd brevly
docker compose up --build
```

Then open http://localhost:5173. The API runs at http://localhost:3333, and database migrations run automatically when it starts.

CSV reports go to a local S3-compatible storage, so no Cloudflare account is needed.

To stop the containers, run `docker compose down`. Add `-v` to also delete the saved links.

### Running the server without Docker

Requires Node.js 24 or later. PostgreSQL and the local storage still run in Docker.

```bash
docker compose stop server web
docker compose up -d postgres storage
cd server
cp .env.example .env
npm install
```

Fill in the `CLOUDFLARE_*` variables in `.env` with your Cloudflare R2 credentials. `CLOUDFLARE_PUBLIC_URL` is the public address of the bucket. To use the local storage instead:

```bash
CLOUDFLARE_ACCOUNT_ID="local"
CLOUDFLARE_ACCESS_KEY_ID="local"
CLOUDFLARE_SECRET_ACCESS_KEY="local"
CLOUDFLARE_BUCKET="brevly"
CLOUDFLARE_PUBLIC_URL="http://localhost:9090/brevly"
CLOUDFLARE_ENDPOINT="http://localhost:9090"
```

Then apply the migrations and start the server:

```bash
npm run db:migrate
npm run dev
```

### Running the web application without Docker

```bash
cd web
cp .env.example .env
npm install
npm run dev
```

It runs at http://localhost:5173 and needs the server running.

### Tests

The tests use a separate `brevly_test` database, created automatically. With PostgreSQL and the local storage running:

```bash
cd server
npm test
```

The web application tests run on their own, with `npm test` inside `web`.

## CSV reports

- **Storage:** Docker Compose always uses the local storage. To serve reports through the Cloudflare CDN, run the server without Docker and set your R2 credentials in `.env`.
- **Access:** each report has a random, unique name, but anyone with its URL can open it.
- **Cleanup:** reports are not deleted automatically. On R2, a lifecycle rule for the `exports/` prefix can remove old files.

## API

| Method | Route | Description |
| --- | --- | --- |
| `POST` | `/links` | Create a link from `originalUrl` and `shortUrl` |
| `GET` | `/links` | List links, newest first (`cursor` and `pageSize` query params) |
| `GET` | `/links/:shortUrl` | Get the original URL |
| `PATCH` | `/links/:shortUrl/access` | Increment the access count |
| `DELETE` | `/links/:shortUrl` | Delete a link |
| `POST` | `/links/exports` | Generate the CSV report and get its public URL |

`shortUrl` is only the custom part of the address, such as `my-link`. It accepts letters, numbers, hyphens and underscores.
