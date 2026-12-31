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

## Status

Work in progress. Setup instructions will be added with the Docker environment.
