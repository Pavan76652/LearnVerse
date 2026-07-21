# 1. Complete Software Architecture

## 1.1 Architectural Style

**Modular Monolith (API) + Microservice (AI) + SPA**

- The Node.js API is a **modular monolith**: domain modules with strict boundaries, extractable to microservices later if needed.
- The Python AI service is a **dedicated microservice** due to different runtime, dependencies, GPU options, and scaling profile.
- Background processing runs as **separate worker processes** on Railway (same repo, different entrypoint).

---

## 1.2 Service Boundaries

### Frontend — `apps/web`

| Responsibility | Details |
|----------------|---------|
| Rendering | SPA with SSR-like SEO via Vite SSR prerender for public pages |
| Routing | Public (landing, course catalog) vs. protected (dashboard, player) |
| State | TanStack Query (server), Zustand (UI), localStorage (drafts) |
| Realtime | WebSocket client for notifications, live leaderboard |
| PWA | Service worker caches static assets + last-viewed lesson metadata |

### API Gateway — `apps/api`

| Module | Responsibility |
|--------|----------------|
| `auth` | Register, login, OAuth, JWT refresh, password reset |
| `users` | Profile, preferences, avatar |
| `courses` | Catalog, modules, lessons, content delivery |
| `enrollments` | Enroll, unenroll, access control |
| `progress` | Unit completion, time spent, resume position |
| `submissions` | Code exercises, project uploads |
| `quizzes` | Attempts, scoring, explanations |
| `gamification` | XP, levels, badges, streaks |
| `leaderboards` | Global, course, weekly rankings |
| `bookmarks` | Save lessons/units |
| `notes` | Per-lesson notes (rich text) |
| `certificates` | Issue, verify, PDF generation |
| `notifications` | In-app + email triggers |
| `search` | Full-text search (PostgreSQL `tsvector` + later Elasticsearch) |
| `admin` | CRUD for all entities, analytics dashboards |
| `analytics` | Event ingestion, aggregation queries |
| `career` | Roadmaps, mock interviews scheduling |
| `ai-proxy` | Proxies to Python service with auth + rate limiting |

### AI Service — `apps/ai-service`

| Module | Responsibility |
|--------|----------------|
| `tutor` | Conversational tutoring with lesson context (RAG) |
| `grader` | Code exercise evaluation (sandboxed execution) |
| `rag` | Embedding ingestion, retrieval, chunk management |
| `mock-interview` | Structured interview sessions with rubric scoring |
| `content-gen` | Admin assist: generate quiz questions, flashcards (admin only) |

### Workers — `apps/api/src/workers`

| Queue | Jobs |
|-------|------|
| `email` | Welcome, streak reminders, certificate ready |
| `certificates` | PDF render + Cloudinary upload |
| `analytics` | Nightly rollups, leaderboard recompute |
| `ai-batch` | Bulk embedding generation for new content |
| `notifications` | Push digest emails |

---

## 1.3 Request Flow Diagrams

### Authenticated API Request

```mermaid
sequenceDiagram
  participant C as React SPA
  participant V as Vercel Edge
  participant A as Express API
  participant R as Redis
  participant P as PostgreSQL

  C->>V: GET /api/v1/courses (Bearer token)
  V->>A: Forward request
  A->>R: Check rate limit bucket
  A->>A: Verify JWT signature + expiry
  A->>P: Query with user context
  P-->>A: Rows
  A->>R: Cache response (optional, TTL 60s)
  A-->>C: JSON response
```

### AI Tutor Conversation

```mermaid
sequenceDiagram
  participant C as React SPA
  participant A as Express API
  participant R as Redis
  participant AI as FastAPI AI Service
  participant P as PostgreSQL
  participant LLM as LLM Provider

  C->>A: POST /api/v1/ai/tutor/chat
  A->>A: Auth + rate limit + token budget check
  A->>R: Get session context cache
  A->>AI: Forward with lesson_id + user message
  AI->>P: Fetch lesson embeddings (RAG)
  AI->>LLM: Stream completion
  LLM-->>AI: Token stream
  AI-->>A: SSE stream
  A-->>C: SSE proxy stream
  AI->>P: Persist message history
```

### Code Submission & Grading

```mermaid
sequenceDiagram
  participant C as Playground
  participant A as Express API
  participant P as PostgreSQL
  participant AI as FastAPI Grader
  participant SB as Sandbox (Docker)

  C->>A: POST /api/v1/submissions
  A->>P: Save submission (status: pending)
  A->>AI: Grade request (async)
  AI->>SB: Execute tests in isolated container
  SB-->>AI: Test results
  AI->>P: Update submission (score, feedback)
  A-->>C: 202 Accepted + polling URL
  C->>A: GET /api/v1/submissions/:id
  A-->>C: Graded result
```

---

## 1.4 Content Architecture

Lessons are **compositions of typed blocks** stored as JSONB:

```typescript
type LearningUnit = {
  id: string;
  type: 'intro' | 'objectives' | 'animation' | 'diagram' | 'analogy'
      | 'cheatsheet' | 'code-example' | 'playground' | 'exercise'
      | 'quiz' | 'flashcard' | 'project' | 'interview-qa';
  order: number;
  content: BlockContent; // discriminated union per type
  metadata: {
    estimatedMinutes: number;
    requiredForCompletion: boolean;
  };
};
```

Content authoring pipeline:
1. Authors write MDX in `content/courses/{slug}/`
2. Build script validates schema → generates JSONB seed files
3. Admin panel can override/publish versions
4. Published version immutable; edits create new `content_version`

---

## 1.5 Scalability Strategy

### Horizontal Scaling

| Component | Strategy |
|-----------|----------|
| Frontend | Vercel auto-scale, edge caching |
| API | Railway replicas behind load balancer |
| AI Service | Separate scaling; queue-based for batch |
| PostgreSQL | Supabase read replicas; PgBouncer pooling |
| Redis | Redis Cluster or Upstash for serverless option |

### Caching Layers

```
L1: Browser (TanStack Query staleTime)
L2: CDN (static assets, public course metadata)
L3: Redis (API responses, session, AI context, leaderboard)
L4: PostgreSQL materialized views (analytics dashboards)
```

### Database Partitioning (Future)

- `analytics_events` — partitioned by month
- `ai_messages` — partitioned by `created_at`
- `leaderboard_scores` — weekly table rotation

---

## 1.6 Realtime Architecture

- **WebSocket** (Socket.io on API) for:
  - Live notifications
  - Leaderboard position updates
  - AI tutor streaming (alternative to SSE)
- Redis Pub/Sub for cross-replica WebSocket fan-out

---

## 1.7 Search Architecture

**Phase 1:** PostgreSQL full-text search
- `tsvector` columns on `courses`, `lessons`, `learning_units`
- GIN indexes

**Phase 2 (at scale):** Elasticsearch / Typesense
- Sync via change-data-capture or nightly bulk index

---

## 1.8 Media Pipeline

```
Upload → API (signed Cloudinary URL) → Cloudinary transform → CDN URL stored in DB
```

- Videos: adaptive streaming via Cloudinary
- Animations: Lottie JSON hosted on CDN
- Diagrams: SVG inline or Cloudinary
- User avatars: Cloudinary face detection crop

---

## 1.9 Observability

| Signal | Tool |
|--------|------|
| Logs | Structured JSON → Railway logs / Datadog |
| Metrics | Prometheus-compatible `/metrics` endpoint |
| Traces | OpenTelemetry → Jaeger/Datadog |
| Errors | Sentry (frontend + backend) |
| Uptime | Better Uptime / Pingdom |
| AI costs | Custom dashboard: tokens per user/course |

---

## 1.10 Integration Points

| Integration | Purpose |
|-------------|---------|
| Google OAuth 2.0 | Social login |
| GitHub OAuth | Social login (developer audience) |
| Cloudinary | Media storage & CDN |
| Resend / SendGrid | Transactional email |
| OpenAI / Anthropic | LLM providers (abstracted) |
| Stripe (Phase 2) | Premium subscriptions |

---

## 1.11 Error Handling Strategy

```typescript
// Standard API error envelope
{
  "error": {
    "code": "COURSE_NOT_FOUND",
    "message": "Human-readable message",
    "details": {},
    "requestId": "uuid"
  }
}
```

- **4xx** — client errors, no retry
- **5xx** — logged with stack trace, generic message to client
- **AI timeouts** — graceful degradation: "Tutor is busy, try again"
- **Circuit breaker** on AI service calls (opossum library)

---

## 1.12 Multi-Environment Architecture

| Environment | Purpose | Data |
|-------------|---------|------|
| `local` | Developer machines | Docker Compose (PG + Redis) |
| `development` | Shared dev | Seeded test data |
| `staging` | Pre-prod QA | Anonymized prod snapshot |
| `production` | Live users | Real data, backups enabled |
