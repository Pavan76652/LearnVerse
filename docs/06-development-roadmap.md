# 6. Development Roadmap

**Timeline:** 12 months to full platform | **Team assumption:** 4-6 engineers + 1 designer + content team

---

## Phase Overview

| Phase | Duration | Goal | Courses Shipped |
|-------|----------|------|-----------------|
| 0 — Foundation | Weeks 1-3 | Monorepo, CI/CD, auth, design system | — |
| 1 — Core Platform | Weeks 4-8 | Dashboard, catalog, course player (basic) | Foundation |
| 2 — Interactive Learning | Weeks 9-14 | Playground, quizzes, progress, AI tutor v1 | HTML, CSS, JavaScript |
| 3 — Engagement | Weeks 15-20 | Gamification, leaderboards, certificates | React, SQL, Python |
| 4 — Content Expansion | Weeks 21-28 | Admin panel, content pipeline, 10 more courses | NumPy → Statistics |
| 5 — AI Depth | Weeks 29-36 | RAG, mock interviews, advanced tutor | ML → LLMs |
| 6 — Scale & Polish | Weeks 37-44 | Performance, search, revision, analytics | Remaining courses |
| 7 — Launch | Weeks 45-48 | Security audit, load testing, public launch | All 30 courses |

---

## Phase 0: Foundation (Weeks 1-3)

### Week 1 — Project Setup
- [ ] Initialize pnpm monorepo with Turborepo
- [ ] Scaffold `apps/web` (Vite + React + TS + Tailwind)
- [ ] Scaffold `apps/api` (Express + TS + Prisma)
- [ ] Scaffold `apps/ai-service` (FastAPI + Python)
- [ ] Create `packages/shared` with base types
- [ ] Docker Compose: PostgreSQL + Redis locally
- [ ] Environment variable management (`.env.example`)
- [ ] GitHub repo + branch protection rules

### Week 2 — CI/CD & Design System
- [ ] GitHub Actions: lint, typecheck, test on PR
- [ ] Vercel project linked to `apps/web`
- [ ] Railway projects for API + AI service
- [ ] Supabase PostgreSQL provisioned
- [ ] Design tokens (CSS variables, Tailwind config)
- [ ] Core UI primitives: Button, Input, Card, Badge, Avatar
- [ ] ThemeProvider (light/dark/system)
- [ ] AppShell layout with responsive sidebar

### Week 3 — Authentication
- [ ] Database migrations: users, refresh_tokens, user_profiles
- [ ] Email registration + login endpoints
- [ ] JWT access + refresh token rotation
- [ ] Google OAuth integration
- [ ] GitHub OAuth integration
- [ ] Auth pages: Login, Register, Forgot Password
- [ ] Protected route wrapper
- [ ] AuthProvider + silent token refresh

**Milestone:** User can register, login, see empty dashboard.

---

## Phase 1: Core Platform (Weeks 4-8)

### Week 4 — Landing Page
- [ ] Hero section with animations
- [ ] Features grid
- [ ] Learning path preview component
- [ ] Footer with links
- [ ] SEO meta tags + OG image
- [ ] Lighthouse optimization pass

### Week 5 — Course Data Model & API
- [ ] Migrations: courses, modules, lessons, learning_units
- [ ] Course CRUD API (admin only)
- [ ] Course catalog API (public)
- [ ] Content seed script for Foundation course
- [ ] Course schema validation (Zod)

### Week 6 — Course Catalog & Detail
- [ ] Courses page with grid + filters
- [ ] Course detail page with curriculum
- [ ] Enrollment flow
- [ ] Prerequisites check logic

### Week 7 — Course Player (Basic)
- [ ] Course player layout (sidebar + content)
- [ ] Unit renderer for: intro, objectives, animation, diagram, analogy, cheatsheet
- [ ] Lesson navigation (prev/next)
- [ ] Progress tracking API + UI

### Week 8 — Dashboard
- [ ] Dashboard aggregated API endpoint
- [ ] Continue learning card
- [ ] Enrolled courses with progress
- [ ] Foundation course content complete (all block types except playground/quiz)

**Milestone:** User can enroll in Foundation course, complete lessons with rich content.

---

## Phase 2: Interactive Learning (Weeks 9-14)

### Week 9-10 — Coding Playground
- [ ] Monaco Editor integration
- [ ] JavaScript execution (client-side for basics)
- [ ] Server-side sandbox (Docker) for Python/JS
- [ ] PlaygroundBlock + ExerciseBlock components
- [ ] Submission API + status polling

### Week 11 — Quiz System
- [ ] Quiz, quiz_questions, quiz_attempts tables
- [ ] QuizBlock component (all question types)
- [ ] Scoring engine
- [ ] Quiz results with explanations

### Week 12 — AI Tutor v1
- [ ] FastAPI tutor endpoint with streaming
- [ ] OpenAI integration with system prompts
- [ ] AITutorPanel component (slide-in)
- [ ] Session persistence
- [ ] Context injection (current lesson)

### Week 13 — Content: Web Courses
- [ ] HTML course content (8 modules)
- [ ] CSS course content (10 modules)
- [ ] JavaScript course content (12 modules)
- [ ] Content validation pipeline

### Week 14 — Code Example Blocks
- [ ] Syntax-highlighted code examples
- [ ] Copy button
- [ ] Runnable inline examples
- [ ] FlowchartBlock + FlashcardBlock

**Milestone:** Full interactive learning loop with AI tutor. 4 courses live.

---

## Phase 3: Engagement (Weeks 15-20)

### Week 15-16 — Gamification
- [ ] XP system + transactions
- [ ] Level calculation
- [ ] Streak tracking (daily cron job)
- [ ] Achievement definitions + criteria engine
- [ ] XP bar, level badge, streak counter UI
- [ ] Achievement unlock animations

### Week 17 — Leaderboards
- [ ] Leaderboard computation worker (BullMQ)
- [ ] Leaderboard page (weekly/monthly/all-time)
- [ ] WebSocket real-time updates
- [ ] Privacy opt-out

### Week 18 — Certificates
- [ ] Certificate generation worker
- [ ] PDF template (Puppeteer)
- [ ] Cloudinary upload
- [ ] Verification page
- [ ] Profile certificate gallery

### Week 19 — Profile & Settings
- [ ] Profile page with stats + heatmap
- [ ] Settings pages (account, appearance, notifications, privacy)
- [ ] Avatar upload (Cloudinary)

### Week 20 — Content: React + SQL + Python
- [ ] React course (10 modules)
- [ ] SQL course (8 modules)
- [ ] Python course (12 modules)

**Milestone:** Gamified experience with certificates. 7 courses live.

---

## Phase 4: Content Expansion (Weeks 21-28)

### Week 21-22 — Admin Panel
- [ ] Admin dashboard with metrics
- [ ] User management table
- [ ] Course editor (metadata + publish)
- [ ] Module/lesson/unit block editor (drag-and-drop)
- [ ] RBAC middleware (admin, instructor roles)

### Week 23 — Search
- [ ] PostgreSQL full-text search setup
- [ ] Global search (Cmd+K command palette)
- [ ] Search results page

### Week 24 — Bookmarks & Notes
- [ ] Bookmark toggle in course player
- [ ] Bookmarks page
- [ ] Notes panel (TipTap editor)
- [ ] Auto-save with debounce

### Week 25 — Notifications
- [ ] Notification API + WebSocket push
- [ ] Notification bell component
- [ ] Email notifications (Resend)
- [ ] Streak reminder cron job

### Week 26-28 — Data Science Courses
- [ ] NumPy, Pandas, Matplotlib, Data Visualization
- [ ] Excel, Power BI, Statistics
- [ ] Data Structures, Algorithms

**Milestone:** Admin can manage content. 15 courses live.

---

## Phase 5: AI Depth (Weeks 29-36)

### Week 29-30 — RAG Pipeline
- [ ] Content embedding generation worker
- [ ] pgvector setup on Supabase
- [ ] RAG retrieval in AI tutor
- [ ] Source citations in tutor responses

### Week 31-32 — Mock Interviews
- [ ] Mock interview AI flow
- [ ] Role/difficulty selection UI
- [ ] Real-time Q&A with rubric scoring
- [ ] Feedback report page

### Week 33-34 — AI/ML Courses
- [ ] Machine Learning, Deep Learning
- [ ] NLP, Computer Vision
- [ ] Generative AI, LLMs

### Week 35-36 — Advanced AI Courses
- [ ] RAG, LangChain, LangGraph, AI Agents
- [ ] Deployment course
- [ ] Enhanced AI tutor (multi-turn code debugging)

**Milestone:** AI-native courses with RAG tutor. 25 courses live.

---

## Phase 6: Scale & Polish (Weeks 37-44)

### Week 37-38 — Revision Mode
- [ ] Spaced repetition algorithm
- [ ] Weak area detection
- [ ] Revision session UI

### Week 39 — Career Roadmaps
- [ ] Roadmap data model + API
- [ ] Interactive roadmap UI
- [ ] Progress overlay on roadmaps

### Week 39-40 — Performance Optimization
- [ ] API response caching (Redis)
- [ ] Database query optimization
- [ ] Frontend code splitting (route-based)
- [ ] Image optimization (Cloudinary transforms)
- [ ] Lighthouse audit → 90+ all categories

### Week 41 — Analytics Platform
- [ ] Event tracking SDK (frontend)
- [ ] Analytics ingestion API
- [ ] Admin analytics dashboard
- [ ] Course drop-off analysis

### Week 42-44 — Remaining Content
- [ ] Interview Preparation course
- [ ] Career Roadmap course
- [ ] Content QA pass on all 30 courses

**Milestone:** All 30 courses live. Platform optimized for scale.

---

## Phase 7: Launch (Weeks 45-48)

### Week 45 — Security Audit
- [ ] OWASP Top 10 review
- [ ] Penetration testing
- [ ] Dependency vulnerability scan
- [ ] Rate limiting verification
- [ ] GDPR compliance check

### Week 46 — Load Testing
- [ ] k6 load tests: 10K concurrent users
- [ ] Database connection pool tuning
- [ ] Redis cluster verification
- [ ] CDN cache hit ratio validation

### Week 47 — Launch Prep
- [ ] Production environment hardening
- [ ] Monitoring + alerting setup (Sentry, uptime)
- [ ] Runbook documentation
- [ ] Rollback procedures tested

### Week 48 — Public Launch
- [ ] DNS cutover
- [ ] Launch announcement
- [ ] Monitor error rates + performance
- [ ] On-call rotation begins

---

## Team Allocation (Recommended)

| Role | Count | Focus |
|------|-------|-------|
| Frontend Engineer | 2 | React, course player, design system |
| Backend Engineer | 1 | API, auth, database, workers |
| AI Engineer | 1 | FastAPI, RAG, tutor, grader |
| DevOps Engineer | 0.5 | CI/CD, infra, monitoring |
| UI/UX Designer | 1 | Design system, course templates, animations |
| Content Author | 2+ | Course content creation |
| Product Manager | 1 | Roadmap, priorities, QA |

---

## Risk Register

| Risk | Impact | Mitigation |
|------|--------|------------|
| AI costs exceed budget | High | Token budgets, caching, model routing |
| Content creation bottleneck | High | AI-assisted content gen, templates |
| Sandbox security breach | Critical | Docker isolation, no network, timeouts |
| Database performance at scale | High | Read replicas, caching, query optimization |
| OAuth provider downtime | Medium | Email/password fallback always available |

---

## Success Metrics (Launch)

| Metric | Target (Month 1) | Target (Month 6) |
|--------|-------------------|-------------------|
| Registered users | 10,000 | 500,000 |
| DAU | 1,000 | 50,000 |
| Course completion rate | 15% | 25% |
| AI tutor sessions/day | 500 | 25,000 |
| NPS score | > 40 | > 60 |
| API uptime | 99.5% | 99.9% |
