# Learnverse

> **Learn with Pavan using AI** — Learn Anything. Master Everything.

Production-ready monorepo for an AI-powered learning platform.

## Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19, Vite, TypeScript, Tailwind CSS, React Router, Framer Motion, Zustand, TanStack Query, Monaco Editor |
| API | Node.js, Express, TypeScript, Prisma, PostgreSQL, Redis |
| AI | Python, FastAPI |
| Tooling | pnpm, Turborepo, ESLint, Prettier, Husky, Docker |

## Quick Start

```bash
# 1. Copy environment variables
cp .env.example .env

# 2. Install dependencies
npx pnpm@9.15.4 install

# 3. Start PostgreSQL + Redis
pnpm docker:up

# 4. Generate Prisma client + run migrations
pnpm db:generate
pnpm db:push

# 5. Start development
pnpm dev
```

Or run the Windows setup script:

```powershell
.\scripts\setup.ps1
```

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start all apps in development mode |
| `pnpm dev:web` | Frontend only (http://localhost:5173) |
| `pnpm dev:api` | API only (http://localhost:3001) |
| `pnpm build` | Build all packages and apps |
| `pnpm lint` | Lint all packages |
| `pnpm typecheck` | TypeScript check all packages |
| `pnpm test` | Run all tests |
| `pnpm docker:up` | Start Docker services |
| `pnpm db:generate` | Generate Prisma client |
| `pnpm db:migrate` | Run database migrations |

## Health Checks

| Service | Endpoint |
|---------|----------|
| API | http://localhost:3001/health |
| API Ready | http://localhost:3001/health/ready |
| AI | http://localhost:8000/health |

## Packages

See [`docs/PROJECT_BLUEPRINT.md`](./docs/PROJECT_BLUEPRINT.md) for the complete architecture.

Shared XP system: `@learnverse/xp-engine` (configurable awards, level math, previews).
Shared level system: `@learnverse/level-engine` (dynamic levels, badges, progress).
Shared achievements: `@learnverse/achievement-engine` (locked / unlocked / secret / milestone + progress).
Shared badges: `@learnverse/badge-engine` (First Lesson, Quiz Master, streaks, Python Explorer, …).
Shared daily missions: `@learnverse/daily-mission-engine` (lesson / quiz / practice / notes / XP + daily reset).
Shared streaks: `@learnverse/streak-engine` (daily/weekly/monthly, calendar, freeze + recovery architecture).

## Project Structure

```
learnverse/
├── apps/
│   ├── web/          # React frontend (learner + admin)
│   ├── api/          # Express API + Prisma
│   └── ai/           # FastAPI AI service
├── packages/
│   ├── config/              # ESLint + TSConfig
│   ├── types/               # Shared TypeScript types
│   ├── utils/               # Shared utilities
│   ├── ui/                  # Design system
│   ├── content-engine/      # Lesson block schemas & registry
│   ├── visualization/       # Visualizer registry
│   ├── code-visualizer/     # Python trace types
│   ├── playground/          # Playground shared types
│   ├── lesson-templates/    # Curriculum lesson templates
│   ├── python-curriculum/   # Python curriculum builders
│   ├── python-assessments/  # Assessment grading
│   ├── notes-revision/      # Spaced repetition helpers
│   ├── learning-analytics/  # Analytics helpers
│   ├── ai-recommendations/  # Recommendation engine
│   ├── xp-engine/           # Configurable XP / levels / awards
│   ├── level-engine/        # Dynamic levels, badges, progress math
│   ├── achievement-engine/  # Achievements: locked/secret/milestone + progress
│   ├── badge-engine/        # Reusable badge catalog + progress evaluation
│   ├── daily-mission-engine/# Daily missions, rewards, UTC reset architecture
│   └── streak-engine/       # Daily/weekly/monthly streaks, calendar, recovery
├── database/         # DB docs (schema lives in apps/api/prisma)
├── docker/           # Docker + Compose
├── scripts/          # Setup scripts
├── docs/             # Architecture blueprint
└── .github/          # CI/CD workflows
```
