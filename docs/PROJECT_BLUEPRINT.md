# Learn with Pavan using AI — Complete Project Blueprint

> **Tagline:** Learn Anything. Master Everything.  
> **Scale target:** 10M+ users | **Quality bar:** Production-grade, not a demo

---

## Executive Summary

**Learn with Pavan using AI** is a full-stack, AI-native learning platform that guides learners from absolute beginner to professional through a structured curriculum spanning web development, data science, machine learning, and modern AI engineering.

The platform is architected as a **modular monorepo** with clear service boundaries, event-driven progress tracking, and an AI layer that is isolated, observable, and cost-controlled. Every lesson is a composable **Learning Unit** assembled from reusable content blocks (animations, diagrams, code playgrounds, quizzes, projects).

---

## System Context

```mermaid
C4Context
  title System Context — Learn with Pavan using AI

  Person(student, "Learner", "School student to professional")
  Person(admin, "Admin / Instructor", "Content & platform management")

  System(platform, "Learn with Pavan Platform", "Courses, AI tutor, progress, gamification")

  System_Ext(google, "Google OAuth", "Social login")
  System_Ext(github, "GitHub OAuth", "Social login")
  System_Ext(cloudinary, "Cloudinary", "Media CDN")
  System_Ext(openai, "LLM Providers", "GPT, Claude, etc.")
  System_Ext(vercel, "Vercel", "Frontend CDN")
  System_Ext(railway, "Railway", "API hosting")
  System_Ext(supabase, "Supabase", "PostgreSQL")

  Rel(student, platform, "Learns, codes, chats")
  Rel(admin, platform, "Manages content & users")
  Rel(platform, google, "OAuth")
  Rel(platform, github, "OAuth")
  Rel(platform, cloudinary, "Upload media")
  Rel(platform, openai, "AI tutor & grading")
  Rel(platform, vercel, "Serves SPA")
  Rel(platform, railway, "API + workers")
  Rel(platform, supabase, "Persistent data")
```

---

## Architecture Principles

| Principle | Decision |
|-----------|----------|
| **Separation of concerns** | Frontend SPA, Node API gateway, Python AI service, background workers |
| **API-first** | OpenAPI contracts; frontend never talks directly to AI service |
| **Content as data** | Lessons stored as structured JSON + MDX, not hardcoded in React |
| **Progressive enhancement** | Core learning works offline-capable where possible (PWA) |
| **Multi-tenancy ready** | `organization_id` nullable column pattern for future B2B |
| **Observability by default** | Structured logs, traces, metrics on every service |
| **Security in depth** | JWT + refresh rotation, RBAC, rate limits, input sanitization |
| **Cost-aware AI** | Redis caching, token budgets, model routing by task complexity |

---

## High-Level Architecture

```mermaid
flowchart TB
  subgraph Client["Client Layer"]
    WEB["React SPA (Vite)"]
    PWA["Service Worker / PWA"]
  end

  subgraph Edge["Edge / CDN"]
    VERCEL["Vercel CDN + Edge Middleware"]
  end

  subgraph Gateway["API Gateway — Node.js / Express"]
    AUTH["Auth Service"]
    API["REST API v1"]
    WS["WebSocket — realtime"]
    RATE["Rate Limiter"]
  end

  subgraph Services["Domain Services"]
    COURSE["Course Service"]
    PROGRESS["Progress Service"]
    GAMIFY["Gamification Service"]
    SOCIAL["Social / Leaderboard"]
    NOTIFY["Notification Service"]
    SEARCH["Search Service"]
    CERT["Certificate Service"]
  end

  subgraph AI["AI Layer — Python / FastAPI"]
    TUTOR["AI Tutor"]
    GRADE["Auto-grader"]
    RAG["RAG Pipeline"]
    EMBED["Embedding Service"]
  end

  subgraph Data["Data Layer"]
    PG[("PostgreSQL — Supabase")]
    REDIS[("Redis — cache, sessions, queues")]
    S3["Cloudinary — media"]
  end

  subgraph Workers["Background Workers"]
    JOBS["BullMQ Job Processors"]
    ANALYTICS["Analytics Aggregator"]
  end

  WEB --> VERCEL --> API
  WEB --> WS
  API --> AUTH
  API --> COURSE & PROGRESS & GAMIFY & SOCIAL & NOTIFY & SEARCH & CERT
  API --> TUTOR & GRADE & RAG
  Services --> PG
  Services --> REDIS
  AI --> REDIS
  AI --> PG
  JOBS --> PG
  JOBS --> REDIS
  COURSE --> S3
```

---

## Technology Stack (Confirmed)

| Layer | Technology | Rationale |
|-------|------------|-----------|
| Frontend | React 18 + TypeScript + Vite | Fast HMR, tree-shaking, ecosystem |
| Styling | Tailwind CSS + CSS variables | Design tokens, dark/light theming |
| Routing | React Router v6 | Nested layouts for course player |
| Animation | Framer Motion + Lottie | Lesson animations, micro-interactions |
| Code editor | Monaco Editor | VS Code parity for playground |
| API client | TanStack Query + Axios | Server state caching, optimistic updates |
| Client state | Zustand | Lightweight, no boilerplate |
| Backend | Node.js + Express + TypeScript | Unified TS types with frontend via shared package |
| AI backend | Python + FastAPI | ML/AI ecosystem, async, OpenAPI |
| Database | PostgreSQL (Supabase) | ACID, JSONB for lesson content, RLS option |
| Cache / Queue | Redis + BullMQ | Sessions, rate limits, AI response cache, jobs |
| Auth | JWT (access) + HTTP-only refresh cookie | Stateless + secure rotation |
| OAuth | Google + GitHub via Passport.js | Social login |
| Media | Cloudinary | Transformations, CDN, video |
| Frontend deploy | Vercel | Edge, preview deploys, analytics |
| Backend deploy | Railway | Docker, auto-scale, env management |

---

## Document Index

| # | Document | Description |
|---|----------|-------------|
| 1 | [01-software-architecture.md](./01-software-architecture.md) | Services, patterns, data flow, scalability |
| 2 | [02-folder-structure.md](./02-folder-structure.md) | Monorepo layout |
| 3 | [03-database-schema.md](./03-database-schema.md) | Full PostgreSQL schema |
| 4 | [04-ui-component-hierarchy.md](./04-ui-component-hierarchy.md) | React component tree |
| 5 | [05-feature-breakdown.md](./05-feature-breakdown.md) | Feature specs & acceptance criteria |
| 6 | [06-development-roadmap.md](./06-development-roadmap.md) | Phased delivery plan |
| 7 | [07-api-structure.md](./07-api-structure.md) | REST API contracts |
| 8 | [08-state-management.md](./08-state-management.md) | Client & server state strategy |
| 9 | [09-security-strategy.md](./09-security-strategy.md) | Auth, RBAC, compliance |
| 10 | [10-deployment-strategy.md](./10-deployment-strategy.md) | CI/CD, environments, infra |
| 11 | [11-coding-standards.md](./11-coding-standards.md) | Linting, testing, PR rules |
| 12 | [12-naming-conventions.md](./12-naming-conventions.md) | Files, DB, API naming |

---

## Learning Path (Curriculum Graph)

The curriculum is modeled as a **directed acyclic graph (DAG)** of courses. Learners follow the default path but may branch (e.g., skip Excel if already proficient).

```
Foundation → HTML → CSS → JavaScript → React → SQL → Python
  → NumPy → Pandas → Matplotlib → Data Visualization
  → Excel → Power BI → Statistics
  → Data Structures → Algorithms
  → Machine Learning → Deep Learning
  → NLP → Computer Vision → Generative AI → LLMs
  → RAG → LangChain → LangGraph → AI Agents
  → Deployment → Interview Prep → Career Roadmap
```

Each course contains: **Modules → Lessons → Learning Units (blocks)**.

---

## Core Domain Models

```
User ──┬── Enrollment ── Course ── Module ── Lesson ── LearningUnit
       ├── Progress (per unit)
       ├── Submission (exercises, projects)
       ├── QuizAttempt
       ├── Bookmark / Note
       ├── Achievement / XP / Streak
       ├── Certificate
       └── AITutorSession
```

---

## Non-Functional Requirements (10M Users)

| Requirement | Target |
|-------------|--------|
| API p95 latency | < 200ms (non-AI endpoints) |
| AI tutor first token | < 1.5s |
| Uptime SLA | 99.9% |
| Concurrent learners | 50K+ simultaneous |
| Database | Read replicas + connection pooling (PgBouncer) |
| CDN cache hit ratio | > 90% for static assets |
| Lighthouse score | > 90 (Performance, Accessibility, SEO) |
| WCAG | 2.1 AA compliance |

---

## Monorepo Structure (Summary)

```
learn-with-pavan/
├── apps/
│   ├── web/                 # React frontend
│   ├── api/                 # Node.js Express API
│   └── ai-service/          # Python FastAPI
├── packages/
│   ├── shared/              # Shared TypeScript types & utils
│   ├── ui/                  # Design system components
│   └── eslint-config/       # Shared lint rules
├── docs/                    # Architecture & specs (this folder)
├── infrastructure/          # Docker, Terraform, CI
└── content/                 # Course content (MDX/JSON)
```

See [02-folder-structure.md](./02-folder-structure.md) for the complete tree.

---

## Phase 0 — Next Steps (Before Code)

1. Initialize monorepo (pnpm workspaces + Turborepo)
2. Scaffold apps with health-check endpoints
3. Provision Supabase project + Redis instance
4. Set up CI/CD pipelines (GitHub Actions → Vercel + Railway)
5. Implement auth flow end-to-end
6. Build design system tokens + core UI primitives
7. Ship Foundation course as vertical slice (proves full stack)

See [06-development-roadmap.md](./06-development-roadmap.md) for the full 12-month plan.

---

## Design System Tokens

```css
--color-primary:    #2563EB;
--color-secondary:  #7C3AED;
--color-success:    #10B981;
--color-warning:    #F59E0B;
--color-error:      #EF4444;
--color-bg-light:   #F8FAFC;
--color-bg-dark:    #0F172A;
```

Typography: **Inter** (UI), **JetBrains Mono** (code).  
Border radius: `rounded-xl` (12px) cards, `rounded-2xl` (16px) modals.  
Glassmorphism: `backdrop-blur-xl bg-white/10 dark:bg-slate-900/40`.

---

## Key Architectural Decisions (ADRs)

### ADR-001: Monorepo over polyrepo
**Status:** Accepted — shared types, atomic releases, simpler CI.

### ADR-002: Node gateway + Python AI microservice
**Status:** Accepted — keeps AI dependencies isolated; Node handles CRUD at scale.

### ADR-003: Lesson content in PostgreSQL JSONB + MDX files in repo
**Status:** Accepted — version-controlled content, runtime flexibility for blocks.

### ADR-004: TanStack Query for server state, Zustand for UI state
**Status:** Accepted — avoids Redux complexity; clear separation.

### ADR-005: BullMQ for async jobs
**Status:** Accepted — certificate generation, analytics, email, AI batch grading.

### ADR-006: Supabase PostgreSQL with application-level auth (not Supabase Auth)
**Status:** Accepted — full control over JWT strategy and OAuth flows.

---

*Blueprint version: 1.0.0 | Last updated: July 2026*
