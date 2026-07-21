# 12. Naming Conventions

## 12.1 General Rules

| Rule | Convention | Example |
|------|------------|---------|
| Clarity over brevity | Descriptive names | `calculateCourseProgress` not `calcProg` |
| English only | No abbreviations except standard | `api`, `url`, `id`, `xp` are OK |
| Consistent casing per context | See tables below | — |
| No Hungarian notation | No `strName`, `arrItems` | `displayName`, `courses` |
| Boolean prefix | `is`, `has`, `can`, `should` | `isPublished`, `hasCompleted` |
| Event handlers | `handle` + Event | `handleSubmit`, `handleEnroll` |
| Callbacks (props) | `on` + Event | `onSubmit`, `onEnroll` |
| Async functions | Verb describing action | `fetchCourses`, `createEnrollment` |

---

## 12.2 File & Directory Naming

| Type | Convention | Example |
|------|------------|---------|
| React component | PascalCase `.tsx` | `CourseCard.tsx` |
| React hook | camelCase `.ts` | `useAuth.ts` |
| Page component | PascalCase + `Page` | `DashboardPage.tsx` |
| Service/API module | kebab-case `.ts` | `auth.service.ts` |
| Utility module | kebab-case `.ts` | `format-date.ts` |
| Zustand store | kebab-case `.store.ts` | `player.store.ts` |
| Type definitions | kebab-case `.ts` | `course.types.ts` |
| Test files | same name + `.test` | `CourseCard.test.tsx` |
| Constants | kebab-case `.ts` | `xp-values.ts` |
| CSS files | kebab-case `.css` | `globals.css` |
| Directories | kebab-case | `course-player/`, `ai-tutor/` |
| Python modules | snake_case | `tutor_service.py` |
| Python tests | `test_` prefix | `test_tutor.py` |
| Content files | kebab-case | `01-introduction.json` |
| Docker files | `Dockerfile.{service}` | `Dockerfile.api` |

---

## 12.3 TypeScript Naming

| Type | Convention | Example |
|------|------------|---------|
| Interface | PascalCase | `User`, `CourseFilters` |
| Type alias | PascalCase | `UserRole`, `LearningUnit` |
| Enum | PascalCase (members too) | `UnitType.Playground` |
| Function | camelCase | `calculateLevel()` |
| Variable | camelCase | `courseList`, `isLoading` |
| Constant | SCREAMING_SNAKE | `MAX_UPLOAD_SIZE`, `XP_VALUES` |
| React component | PascalCase | `CourseCard` |
| Custom hook | camelCase, `use` prefix | `useCourse()` |
| Generic type param | Single uppercase | `T`, `K`, `V` |
| Props interface | Component + `Props` | `CourseCardProps` |
| Zod schema | camelCase + `Schema` | `registerSchema` |
| API response type | Entity + `Response` | `CourseListResponse` |
| API request type | Action + `Input` / `Request` | `RegisterInput` |

---

## 12.4 Database Naming

| Type | Convention | Example |
|------|------------|---------|
| Tables | snake_case, plural | `users`, `learning_units` |
| Columns | snake_case | `display_name`, `created_at` |
| Primary key | `id` (UUID) | `id` |
| Foreign key | `{table_singular}_id` | `user_id`, `course_id` |
| Junction tables | `{table1}_{table2}` | `course_prerequisites` |
| Indexes | `idx_{table}_{columns}` | `idx_users_email` |
| Unique constraints | `{table}_{columns}_unique` | `users_email_unique` |
| Enums (DB) | snake_case strings | `'not_started'`, `'in_progress'` |
| Timestamps | `created_at`, `updated_at`, `deleted_at` | — |
| Boolean columns | `is_` prefix | `is_published`, `is_active` |
| Count columns | `_count` suffix | `enrollment_count` |

---

## 12.5 API Naming

| Type | Convention | Example |
|------|------------|---------|
| Base path | `/api/v1` | — |
| Resources | plural nouns, kebab-case | `/courses`, `/learning-units` |
| Nested resources | parent/child | `/courses/:slug/curriculum` |
| Actions | POST to sub-resource | `/progress/units/:id/complete` |
| Query params | camelCase | `?difficulty=beginner&sortOrder=asc` |
| Path params | camelCase | `:courseId`, `:lessonId` |
| Headers | kebab-case | `X-RateLimit-Remaining` |
| Error codes | SCREAMING_SNAKE | `VALIDATION_ERROR`, `NOT_FOUND` |
| WebSocket events | namespace:action | `leaderboard:update` |

### REST Resource Map

```
/api/v1/
├── auth/
│   ├── register
│   ├── login
│   ├── refresh
│   ├── logout
│   ├── google
│   ├── google/callback
│   ├── github
│   └── github/callback
├── users/
│   ├── me
│   └── :username
├── courses/
│   ├── (list)
│   ├── learning-path
│   └── :slug
│       └── curriculum
├── enrollments/
├── lessons/:id
├── progress/
│   └── units/:unitId
├── submissions/
├── quizzes/:id
│   └── attempts
├── ai/tutor/
│   └── sessions/:id/chat
├── gamification/
├── leaderboards/
├── certificates/
│   └── verify/:code
├── bookmarks/
├── notes/
├── notifications/
├── search/
├── dashboard
├── career/roadmaps/
├── mock-interviews/
└── admin/
```

---

## 12.6 CSS & Tailwind Naming

| Type | Convention | Example |
|------|------------|---------|
| CSS variables | `--{category}-{name}` | `--color-primary`, `--radius-card` |
| Tailwind classes | Utility-first (default) | `bg-primary text-white rounded-xl` |
| Custom classes | kebab-case (rare) | `.glass-card`, `.text-gradient` |
| Data attributes | kebab-case | `data-theme="dark"` |

### Design Token Names

```css
--color-primary: #2563EB;
--color-secondary: #7C3AED;
--color-success: #10B981;
--color-warning: #F59E0B;
--color-error: #EF4444;
--color-bg-light: #F8FAFC;
--color-bg-dark: #0F172A;
--color-text-primary: var(--color-slate-900);
--color-text-muted: var(--color-slate-500);
--radius-sm: 0.375rem;
--radius-md: 0.5rem;
--radius-lg: 0.75rem;
--radius-xl: 1rem;
--shadow-card: 0 1px 3px rgba(0,0,0,0.1);
--font-sans: 'Inter', system-ui, sans-serif;
--font-mono: 'JetBrains Mono', monospace;
```

---

## 12.7 Environment Variable Naming

| Pattern | Example |
|---------|---------|
| SCREAMING_SNAKE | `DATABASE_URL` |
| Service prefix for shared envs | `VITE_API_URL`, `AI_SERVICE_SECRET` |
| Boolean as string | `NODE_ENV=production` |
| No secrets in `VITE_` vars | Only public keys in frontend env |

---

## 12.8 Git Naming

| Type | Convention | Example |
|------|------------|---------|
| Branch | `type/TICKET-description` | `feature/LWP-42-course-player` |
| Tag (release) | `v{major}.{minor}.{patch}` | `v1.0.0` |
| Tag (pre-release) | `v{major}.{minor}.{patch}-{stage}.{n}` | `v1.0.0-beta.1` |

---

## 12.9 Content Naming

| Type | Convention | Example |
|------|------------|---------|
| Course slug | kebab-case | `machine-learning` |
| Module slug | kebab-case with order | `01-basics` |
| Lesson slug | kebab-case with order | `03-variables-and-types` |
| Unit slug | kebab-case with order | `04-playground` |
| Asset files | kebab-case | `closure-diagram.svg` |
| Lottie files | kebab-case | `js-event-loop.json` |

---

## 12.10 Redis Key Naming

```
{namespace}:{entity}:{identifier}:{sub-entity}

session:{userId}
ratelimit:{ip}:{endpoint}
cache:course:{slug}
cache:leaderboard:{period}:{scope}
ai:context:{sessionId}
ai:budget:{userId}:{date}
streak:{userId}
```

---

## 12.11 Analytics Event Naming

```
{object}_{action}

page_viewed
course_enrolled
lesson_started
lesson_completed
unit_completed
quiz_submitted
exercise_submitted
ai_tutor_message_sent
achievement_earned
certificate_issued
search_performed
```

Event properties use camelCase:

```json
{
  "eventName": "lesson_completed",
  "properties": {
    "courseId": "uuid",
    "lessonId": "uuid",
    "timeSpentSeconds": 342,
    "xpEarned": 50
  }
}
```

---

## 12.12 Icon & Asset Naming

| Type | Convention | Example |
|------|------------|---------|
| SVG icons | kebab-case | `arrow-right.svg`, `book-open.svg` |
| Course thumbnails | `{course-slug}-thumb.webp` | `javascript-thumb.webp` |
| Badge icons | `badge-{achievement-slug}.svg` | `badge-first-lesson.svg` |
| OG images | `og-{page}.png` | `og-landing.png` |

---

## 12.13 Quick Reference Card

```
Files:       kebab-case          course-card.tsx (components: PascalCase file)
Components:  PascalCase          CourseCard
Functions:   camelCase           calculateLevel()
Variables:   camelCase           isEnrolled
Constants:   SCREAMING_SNAKE     MAX_RETRIES
Types:       PascalCase          UserRole
DB tables:   snake_case plural   learning_units
DB columns:  snake_case          created_at
API paths:   kebab-case plural   /api/v1/courses
Env vars:    SCREAMING_SNAKE     DATABASE_URL
CSS vars:    --kebab-case        --color-primary
Redis keys:  colon-separated     cache:course:slug
Git branches: type/TICKET-desc   feature/LWP-42-player
Events:      snake_case          lesson_completed
```
