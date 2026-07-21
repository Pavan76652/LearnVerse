# 10. Deployment Strategy

## 10.1 Environment Architecture

| Environment | Frontend | API | AI Service | Database | Purpose |
|-------------|----------|-----|------------|----------|---------|
| Local | `localhost:5173` | `localhost:3001` | `localhost:8000` | Docker PG + Redis | Development |
| Preview | `*.vercel.app` | Railway preview | Railway preview | Dev Supabase | PR previews |
| Staging | `staging.learnwithpavan.com` | `api-staging.*` | `ai-staging.*` | Staging Supabase | QA |
| Production | `learnwithpavan.com` | `api.learnwithpavan.com` | `ai.learnwithpavan.com` | Prod Supabase | Live users |

---

## 10.2 Infrastructure Diagram

```mermaid
flowchart TB
  subgraph DNS["DNS (Cloudflare)"]
    DOMAIN["learnwithpavan.com"]
  end

  subgraph Vercel["Vercel"]
    WEB["React SPA"]
    EDGE["Edge Middleware"]
    PREVIEW["Preview Deploys"]
  end

  subgraph Railway["Railway"]
    API1["API Instance 1"]
    API2["API Instance 2"]
    AI["AI Service"]
    WORKER["Background Workers"]
    REDIS["Redis"]
  end

  subgraph Supabase["Supabase"]
    PG["PostgreSQL"]
    PGREAD["Read Replica"]
  end

  subgraph External["External Services"]
    CL["Cloudinary CDN"]
    LLM["LLM Providers"]
    EMAIL["Resend Email"]
    SENTRY["Sentry"]
  end

  DOMAIN --> WEB
  DOMAIN --> API1
  WEB --> API1
  API1 --> PG
  API2 --> PG
  API1 --> REDIS
  API1 --> AI
  AI --> LLM
  AI --> PG
  WORKER --> PG
  WORKER --> REDIS
  PG --> PGREAD
  API1 --> CL
  WORKER --> EMAIL
  WEB --> SENTRY
  API1 --> SENTRY
```

---

## 10.3 CI/CD Pipeline

### GitHub Actions Workflow

```yaml
# .github/workflows/ci.yml
# Triggered on: pull_request, push to main

Jobs:
  1. lint-and-typecheck
     - pnpm install
     - turbo lint
     - turbo typecheck

  2. test
     - turbo test
     - Upload coverage to Codecov

  3. build
     - turbo build
     - Verify all apps compile

  4. security
     - npm audit (fail on critical)
     - Trivy container scan

  5. deploy-preview (on PR)
     - Vercel preview deploy (automatic)
     - Railway preview environment

  6. deploy-staging (on push to main)
     - Vercel staging deploy
     - Railway staging deploy
     - Run smoke tests

  7. deploy-production (manual approval)
     - Vercel production deploy
     - Railway production deploy
     - Run health checks
     - Notify Slack
```

### Deployment Flow

```
Feature Branch → PR → CI (lint, test, build, security)
                         ↓
                    Preview Deploy (Vercel + Railway)
                         ↓
                    Code Review + Approval
                         ↓
                    Merge to main → Staging Deploy → Smoke Tests
                                                         ↓
                                                    Manual Promote → Production
```

---

## 10.4 Frontend Deployment (Vercel)

### Configuration (`vercel.json`)

```json
{
  "framework": "vite",
  "buildCommand": "cd apps/web && pnpm build",
  "outputDirectory": "apps/web/dist",
  "installCommand": "pnpm install",
  "rewrites": [
    { "source": "/api/(.*)", "destination": "https://api.learnwithpavan.com/api/$1" }
  ],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "X-Frame-Options", "value": "DENY" }
      ]
    },
    {
      "source": "/assets/(.*)",
      "headers": [
        { "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }
      ]
    }
  ]
}
```

### Vercel Features Used

| Feature | Purpose |
|---------|---------|
| Preview deployments | Every PR gets a unique URL |
| Edge middleware | Auth redirect, geo-routing (future) |
| Analytics | Web vitals monitoring |
| Speed Insights | Real user performance data |

---

## 10.5 Backend Deployment (Railway)

### Services on Railway

| Service | Dockerfile | Instances | Resources |
|---------|------------|-----------|-----------|
| `api` | `Dockerfile.api` | 2+ (auto-scale) | 1 vCPU, 1GB RAM |
| `ai-service` | `Dockerfile.ai` | 1-2 | 2 vCPU, 2GB RAM |
| `worker` | `Dockerfile.api` (different CMD) | 1 | 1 vCPU, 1GB RAM |
| `redis` | Railway Redis plugin | 1 | 256MB |

### Dockerfile.api

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api ./apps/api
COPY packages/shared ./packages/shared
RUN corepack enable && pnpm install --frozen-lockfile
RUN pnpm --filter api build

FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/apps/api/dist ./dist
COPY --from=builder /app/apps/api/node_modules ./node_modules
COPY --from=builder /app/apps/api/prisma ./prisma
EXPOSE 3001
HEALTHCHECK CMD wget -qO- http://localhost:3001/health || exit 1
CMD ["node", "dist/index.js"]
```

### Health Check Endpoints

```
GET /health          → { status: "ok", version: "1.0.0", uptime: 12345 }
GET /health/ready    → checks DB + Redis connectivity
GET /health/live     → basic process alive check
```

---

## 10.6 Database Deployment (Supabase)

### Setup

| Config | Value |
|--------|-------|
| Region | ap-south-1 (Mumbai) — closest to target users |
| Plan | Pro (production) |
| Connection pooling | PgBouncer (transaction mode) |
| Max connections | 200 (pooled) |
| Backups | Daily automatic, 7-day retention |
| Extensions | `pgvector`, `uuid-ossp`, `pg_trgm` |

### Migration Strategy

```
1. Prisma migrate dev (local development)
2. prisma migrate deploy (CI/CD on deploy)
3. Migrations run BEFORE new code deploys
4. Backward-compatible migrations only (no destructive changes in single deploy)
5. Rollback: keep previous Railway deployment active until migration verified
```

---

## 10.7 Environment Variables

### Frontend (`apps/web`)

```env
VITE_API_URL=https://api.learnwithpavan.com
VITE_WS_URL=wss://api.learnwithpavan.com
VITE_GOOGLE_CLIENT_ID=...
VITE_GITHUB_CLIENT_ID=...
VITE_CLOUDINARY_CLOUD_NAME=...
VITE_SENTRY_DSN=...
VITE_APP_ENV=production
```

### API (`apps/api`)

```env
NODE_ENV=production
PORT=3001
DATABASE_URL=postgresql://...@db.supabase.co:5432/postgres
DATABASE_POOL_URL=postgresql://...@db.supabase.co:6543/postgres?pgbouncer=true
REDIS_URL=redis://...
JWT_PRIVATE_KEY=...
JWT_PUBLIC_KEY=...
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
GITHUB_CLIENT_ID=...
GITHUB_CLIENT_SECRET=...
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
AI_SERVICE_URL=https://ai.learnwithpavan.com
AI_SERVICE_SECRET=...
RESEND_API_KEY=...
SENTRY_DSN=...
CORS_ORIGINS=https://learnwithpavan.com
```

### AI Service (`apps/ai-service`)

```env
ENVIRONMENT=production
DATABASE_URL=postgresql://...
REDIS_URL=redis://...
OPENAI_API_KEY=...
ANTHROPIC_API_KEY=...
AI_SERVICE_SECRET=...
SENTRY_DSN=...
MAX_TOKENS_PER_REQUEST=4096
DAILY_TOKEN_BUDGET=50000
```

---

## 10.8 Monitoring & Observability

| Tool | Scope | Alerts |
|------|-------|--------|
| Sentry | Frontend + API + AI errors | Error rate > 1% |
| Vercel Analytics | Web vitals (LCP, FID, CLS) | LCP > 2.5s |
| Railway Metrics | CPU, memory, network | CPU > 80% sustained |
| Supabase Dashboard | DB connections, query time | Connections > 80% |
| Better Uptime | Endpoint availability | Downtime > 1 min |
| Custom dashboard | AI token usage, DAU, completions | Budget > 80% |

### Alerting Channels

- P0/P1: PagerDuty → on-call engineer phone
- P2: Slack `#alerts` channel
- P3: Slack `#monitoring` channel (daily digest)

---

## 10.9 Scaling Strategy

### Phase 1 (0-100K users)

- Single API instance on Railway
- Supabase Pro (no read replica)
- Redis single instance
- Vercel auto-scale (built-in)

### Phase 2 (100K-1M users)

- 2-3 API instances (Railway auto-scale)
- Supabase read replica
- Redis with persistence
- CDN cache optimization
- Database query optimization pass

### Phase 3 (1M-10M users)

- 5+ API instances with load balancer
- Dedicated Redis cluster
- Elasticsearch for search
- AI service horizontal scaling
- Database connection pool tuning (PgBouncer)
- Consider Kubernetes migration for fine-grained control
- Multi-region CDN (Cloudflare)

---

## 10.10 Rollback Procedures

### Frontend Rollback

```bash
# Vercel instant rollback to previous deployment
vercel rollback
# Or: promote previous deployment in Vercel dashboard
```

### Backend Rollback

```bash
# Railway: redeploy previous successful deployment
railway redeploy --service api --deployment <previous-deployment-id>
```

### Database Rollback

```
1. NEVER auto-rollback migrations in production
2. Write a new forward migration to undo changes
3. For catastrophic failure: restore from Supabase backup (point-in-time)
4. RTO: 30 minutes | RPO: 24 hours (daily backups)
```

---

## 10.11 Domain & DNS Configuration

| Record | Type | Value |
|--------|------|-------|
| `learnwithpavan.com` | CNAME | `cname.vercel-dns.com` |
| `www.learnwithpavan.com` | CNAME | `cname.vercel-dns.com` |
| `api.learnwithpavan.com` | CNAME | Railway custom domain |
| `ai.learnwithpavan.com` | CNAME | Railway custom domain |
| `staging.learnwithpavan.com` | CNAME | Vercel staging |
| `_dmarc` | TXT | DMARC policy for email |

---

## 10.12 Cost Estimation (Monthly, at Scale)

| Service | 100K users | 1M users | 10M users |
|---------|-----------|----------|-----------|
| Vercel Pro | $20 | $20 | Enterprise |
| Railway (API + AI + Worker) | $50 | $200 | $1,000+ |
| Supabase Pro | $25 | $75 | $500+ |
| Redis (Upstash/Railway) | $10 | $30 | $100 |
| Cloudinary | $89 | $224 | $900 |
| OpenAI API | $500 | $5,000 | $30,000 |
| Resend Email | $20 | $80 | $400 |
| Sentry | $26 | $80 | $300 |
| **Total** | **~$740** | **~$5,700** | **~$33,000+** |

*AI costs are the largest variable — token budgets and caching are critical.*
