# Canonical Prisma schema is maintained at `apps/api/prisma/schema.prisma`.
# This directory holds database documentation and future migration utilities.

## Commands

Run from the repository root:

```bash
pnpm db:generate   # Generate Prisma client
pnpm db:migrate    # Run migrations (development)
pnpm db:push       # Push schema without migration (prototyping)
```

## Local Development

Start PostgreSQL and Redis via Docker Compose:

```bash
pnpm docker:up
```

Connection string (default):

```
postgresql://learnverse:learnverse@localhost:5432/learnverse?schema=public
```

## Extensions (Production)

Enable these PostgreSQL extensions when deploying:

- `uuid-ossp` or `pgcrypto` (UUID generation — Prisma uses native UUID)
- `pg_trgm` (fuzzy search)
- `vector` (pgvector for RAG embeddings — Phase 5)
