# 2. Folder Structure

## 2.1 Monorepo Root

```
learn-with-pavan/
├── .github/
│   ├── workflows/
│   │   ├── ci.yml                    # Lint, test, typecheck on PR
│   │   ├── deploy-web.yml            # Vercel deploy
│   │   ├── deploy-api.yml            # Railway deploy
│   │   └── deploy-ai.yml             # Railway AI service deploy
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── CODEOWNERS
│
├── apps/
│   ├── web/                          # React + Vite frontend
│   ├── api/                          # Node.js Express backend
│   └── ai-service/                   # Python FastAPI
│
├── packages/
│   ├── shared/                       # Shared TypeScript types & constants
│   ├── ui/                           # Design system (optional extract)
│   ├── eslint-config/                # Shared ESLint config
│   └── tsconfig/                     # Shared TypeScript configs
│
├── content/                          # Course content (version controlled)
│   ├── courses/
│   │   ├── foundation/
│   │   ├── html/
│   │   ├── css/
│   │   └── .../
│   └── schemas/                      # JSON Schema for content validation
│
├── docs/                             # Architecture documentation
├── infrastructure/
│   ├── docker/
│   │   ├── docker-compose.yml        # Local dev stack
│   │   ├── Dockerfile.api
│   │   ├── Dockerfile.ai
│   │   └── Dockerfile.sandbox        # Code execution sandbox
│   └── scripts/
│       ├── seed-db.ts
│       └── migrate-content.ts
│
├── .env.example
├── .gitignore
├── package.json                      # pnpm workspace root
├── pnpm-workspace.yaml
├── turbo.json                        # Turborepo pipeline config
└── README.md
```

---

## 2.2 Frontend — `apps/web/`

```
apps/web/
├── public/
│   ├── favicon.ico
│   ├── og-image.png
│   ├── robots.txt
│   ├── sitemap.xml
│   └── lottie/                       # Shared animation assets
│
├── src/
│   ├── app/                          # App shell & providers
│   │   ├── App.tsx
│   │   ├── providers/
│   │   │   ├── AuthProvider.tsx
│   │   │   ├── ThemeProvider.tsx
│   │   │   ├── QueryProvider.tsx
│   │   │   └── ToastProvider.tsx
│   │   └── router/
│   │       ├── index.tsx
│   │       ├── PublicRoutes.tsx
│   │       ├── ProtectedRoutes.tsx
│   │       └── AdminRoutes.tsx
│   │
│   ├── assets/
│   │   ├── fonts/
│   │   ├── icons/
│   │   └── images/
│   │
│   ├── components/
│   │   ├── ui/                       # Primitives (Button, Card, Input...)
│   │   ├── layout/                   # Header, Sidebar, Footer, Shell
│   │   ├── feedback/                 # Toast, Modal, Skeleton, EmptyState
│   │   ├── data-display/             # Badge, Avatar, ProgressBar, Table
│   │   ├── forms/                    # FormField, Select, Checkbox
│   │   └── domain/                   # Course-specific composed components
│   │
│   ├── features/                     # Feature modules (colocated)
│   │   ├── auth/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── pages/
│   │   │   ├── services/
│   │   │   └── types.ts
│   │   ├── landing/
│   │   ├── dashboard/
│   │   ├── courses/
│   │   ├── course-player/
│   │   ├── playground/
│   │   ├── ai-tutor/
│   │   ├── quizzes/
│   │   ├── projects/
│   │   ├── gamification/
│   │   ├── leaderboards/
│   │   ├── certificates/
│   │   ├── profile/
│   │   ├── settings/
│   │   ├── search/
│   │   ├── bookmarks/
│   │   ├── notes/
│   │   ├── revision/
│   │   ├── mock-interviews/
│   │   ├── career-roadmap/
│   │   ├── notifications/
│   │   └── admin/
│   │
│   ├── hooks/                        # Global shared hooks
│   │   ├── useAuth.ts
│   │   ├── useTheme.ts
│   │   ├── useMediaQuery.ts
│   │   └── useDebounce.ts
│   │
│   ├── lib/
│   │   ├── api-client.ts             # Axios instance + interceptors
│   │   ├── socket.ts                 # WebSocket client
│   │   ├── analytics.ts              # Event tracking
│   │   └── utils.ts                  # cn(), formatters
│   │
│   ├── stores/                       # Zustand stores
│   │   ├── ui.store.ts
│   │   ├── player.store.ts
│   │   └── tutor.store.ts
│   │
│   ├── styles/
│   │   ├── globals.css
│   │   └── tokens.css                # CSS custom properties
│   │
│   ├── types/                        # Frontend-only types
│   └── main.tsx
│
├── index.html
├── vite.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── tsconfig.app.json
└── package.json
```

---

## 2.3 Backend API — `apps/api/`

```
apps/api/
├── src/
│   ├── index.ts                      # Entry point
│   ├── app.ts                        # Express app setup
│   │
│   ├── config/
│   │   ├── env.ts                    # Zod-validated env vars
│   │   ├── database.ts
│   │   ├── redis.ts
│   │   └── cors.ts
│   │
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   ├── rbac.middleware.ts
│   │   ├── rate-limit.middleware.ts
│   │   ├── validate.middleware.ts
│   │   ├── error-handler.middleware.ts
│   │   └── request-id.middleware.ts
│   │
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.routes.ts
│   │   │   ├── auth.schema.ts        # Zod validation
│   │   │   └── strategies/
│   │   │       ├── google.strategy.ts
│   │   │       └── github.strategy.ts
│   │   ├── users/
│   │   ├── courses/
│   │   ├── enrollments/
│   │   ├── progress/
│   │   ├── submissions/
│   │   ├── quizzes/
│   │   ├── gamification/
│   │   ├── leaderboards/
│   │   ├── bookmarks/
│   │   ├── notes/
│   │   ├── certificates/
│   │   ├── notifications/
│   │   ├── search/
│   │   ├── admin/
│   │   ├── analytics/
│   │   ├── career/
│   │   └── ai-proxy/
│   │
│   ├── workers/
│   │   ├── index.ts
│   │   ├── email.worker.ts
│   │   ├── certificate.worker.ts
│   │   └── analytics.worker.ts
│   │
│   ├── websocket/
│   │   ├── socket.server.ts
│   │   └── handlers/
│   │
│   ├── database/
│   │   ├── client.ts                 # Prisma or Drizzle client
│   │   ├── migrations/
│   │   └── seeds/
│   │
│   ├── lib/
│   │   ├── jwt.ts
│   │   ├── logger.ts
│   │   ├── cache.ts
│   │   └── cloudinary.ts
│   │
│   └── types/
│       └── express.d.ts                # Augment Request with user
│
├── prisma/
│   └── schema.prisma                 # OR use drizzle/ folder
│
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
├── tsconfig.json
└── package.json
```

---

## 2.4 AI Service — `apps/ai-service/`

```
apps/ai-service/
├── src/
│   ├── main.py                       # FastAPI entry
│   ├── config.py                     # Pydantic settings
│   │
│   ├── api/
│   │   ├── v1/
│   │   │   ├── router.py
│   │   │   ├── tutor.py
│   │   │   ├── grader.py
│   │   │   ├── rag.py
│   │   │   └── mock_interview.py
│   │   └── deps.py                   # Dependency injection
│   │
│   ├── core/
│   │   ├── llm/
│   │   │   ├── provider.py           # Abstract LLM interface
│   │   │   ├── openai_provider.py
│   │   │   └── anthropic_provider.py
│   │   ├── rag/
│   │   │   ├── embedder.py
│   │   │   ├── retriever.py
│   │   │   └── chunker.py
│   │   ├── sandbox/
│   │   │   └── executor.py           # Docker-based code runner
│   │   └── prompts/
│   │       ├── tutor_system.py
│   │       ├── grader_system.py
│   │       └── interview_system.py
│   │
│   ├── models/                       # Pydantic request/response models
│   ├── services/                     # Business logic
│   ├── db/                           # SQLAlchemy async sessions
│   └── utils/
│       ├── token_counter.py
│       └── rate_limiter.py
│
├── tests/
├── requirements.txt
├── pyproject.toml
├── Dockerfile
└── README.md
```

---

## 2.5 Shared Package — `packages/shared/`

```
packages/shared/
├── src/
│   ├── types/
│   │   ├── user.ts
│   │   ├── course.ts
│   │   ├── lesson.ts
│   │   ├── progress.ts
│   │   ├── gamification.ts
│   │   └── api.ts                    # Request/response DTOs
│   ├── constants/
│   │   ├── roles.ts
│   │   ├── xp-values.ts
│   │   └── learning-path.ts
│   ├── utils/
│   │   ├── slug.ts
│   │   └── date.ts
│   └── index.ts
├── tsconfig.json
└── package.json
```

---

## 2.6 Content — `content/courses/`

```
content/courses/javascript/
├── meta.json                         # Course metadata
├── modules/
│   ├── 01-basics/
│   │   ├── meta.json
│   │   └── lessons/
│   │       ├── 01-introduction/
│   │       │   ├── meta.json
│   │       │   └── units/
│   │       │       ├── 01-intro.json
│   │       │       ├── 02-objectives.json
│   │       │       ├── 03-animation.json
│   │       │       ├── 04-playground.json
│   │       │       └── 05-quiz.json
│   │       └── 02-variables/
│   └── 02-functions/
├── capstone/
│   └── todo-app-project.json
└── assets/
    ├── diagrams/
    └── lottie/
```

---

## 2.7 Feature Module Convention

Every feature in `apps/web/src/features/{name}/` follows:

```
features/{name}/
├── components/     # UI components private to this feature
├── hooks/          # Feature-specific hooks
├── pages/          # Route-level page components
├── services/       # API calls for this feature
├── stores/         # Feature Zustand slice (if needed)
├── types.ts        # Feature types
└── index.ts        # Public exports
```

**Rule:** Features import from `components/ui`, `hooks`, `lib`, `packages/shared`. Features do NOT import from other features directly — use shared events or lift to `app/` level.
