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

The API runs at http://localhost:3333. Check it at http://localhost:3333/health.

### Running the server without Docker

Requires Node.js 24 or later. PostgreSQL still runs in Docker, on port 5433.

```bash
docker compose up -d postgres
cd server
cp .env.example .env
npm install
npm run dev
```

## Status

Work in progress: the links API and the web application are next.
