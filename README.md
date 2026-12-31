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

With Docker Compose, reports are saved to and downloaded from the **local storage** (`http://localhost:9090`), not from the Cloudflare CDN. This lets you try the export without a Cloudflare account. The upload code is the same for both; only the environment variables change.

### Serving reports from Cloudflare R2

1. In the Cloudflare dashboard, create an R2 bucket and enable its **Public Development URL** (or connect a custom domain).
2. Create an R2 API token with the **Object Read & Write** permission for that bucket.
3. With the application running, replace the server container with a local server (requires Node.js 24 or later):

   ```bash
   docker compose stop server
   cd server
   cp .env.example .env
   npm install
   ```

4. Fill in `server/.env`, and do not set `CLOUDFLARE_ENDPOINT`:

   ```bash
   CLOUDFLARE_ACCOUNT_ID="your account ID"
   CLOUDFLARE_ACCESS_KEY_ID="the token's access key ID"
   CLOUDFLARE_SECRET_ACCESS_KEY="the token's secret access key"
   CLOUDFLARE_BUCKET="your bucket name"
   CLOUDFLARE_PUBLIC_URL="https://pub-xxxx.r2.dev"
   ```

5. Start the server with `npm run dev`.

Open http://localhost:5173 and select **Baixar CSV**. The file now comes from the `CLOUDFLARE_PUBLIC_URL` address. To go back to the local storage, stop the server and run `docker compose start server`.

### Good to know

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
