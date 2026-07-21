# 11. Coding Standards

## 11.1 General Principles

1. **TypeScript everywhere** — No `any` unless documented with `// eslint-disable` and justification
2. **Explicit over implicit** — Named exports, typed function signatures, no magic values
3. **Small functions** — Max 40 lines; extract helpers when logic grows
4. **Single responsibility** — One component/function does one thing
5. **DRY with judgment** — Extract on the third repetition, not the second
6. **Fail fast** — Validate inputs at boundaries; throw early with clear messages
7. **No dead code** — Delete unused imports, functions, and files immediately

---

## 11.2 TypeScript Standards

### Strict Configuration

```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "forceConsistentCasingInFileNames": true,
    "exactOptionalPropertyTypes": false
  }
}
```

### Type Patterns

```typescript
// ✅ Use interfaces for object shapes
interface User {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
}

// ✅ Use type for unions and computed types
type UserRole = 'student' | 'instructor' | 'admin' | 'super_admin';

// ✅ Use discriminated unions for content blocks
type LearningUnit =
  | { type: 'intro'; content: IntroContent }
  | { type: 'quiz'; content: QuizContent }
  | { type: 'playground'; content: PlaygroundContent };

// ✅ Use const assertions for constants
const XP_VALUES = {
  UNIT_COMPLETE: 10,
  QUIZ_PASS: 25,
  LESSON_COMPLETE: 50,
} as const;

// ❌ Never use `any`
// ❌ Never use `@ts-ignore` — use `@ts-expect-error` with explanation
// ❌ Never use non-null assertion (`!`) without comment
```

### Function Signatures

```typescript
// ✅ Explicit return types on exported functions
export function calculateLevel(xp: number): number {
  return Math.floor(Math.sqrt(xp / 100));
}

// ✅ Use async/await, not .then() chains
export async function getCourse(slug: string): Promise<Course> {
  const course = await db.course.findUnique({ where: { slug } });
  if (!course) throw new NotFoundError('Course', slug);
  return course;
}
```

---

## 11.3 React Standards

### Component Structure

```typescript
// Order within a component file:
// 1. Imports
// 2. Types/interfaces
// 3. Constants
// 4. Component function
// 5. Sub-components (if small and private)
// 6. Export

interface CourseCardProps {
  course: Course;
  onEnroll?: (courseId: string) => void;
}

export function CourseCard({ course, onEnroll }: CourseCardProps) {
  const { isEnrolled } = useEnrollment(course.id);

  return (
    <Card>
      <CourseThumbnail src={course.thumbnailUrl} alt={course.title} />
      <CardContent>
        <h3>{course.title}</h3>
        <CourseMeta difficulty={course.difficulty} hours={course.estimatedHours} />
      </CardContent>
      <CardFooter>
        <EnrollButton courseId={course.id} isEnrolled={isEnrolled} onEnroll={onEnroll} />
      </CardFooter>
    </Card>
  );
}
```

### React Rules

| Rule | Details |
|------|---------|
| Functional components only | No class components |
| Named exports | `export function Component()` not `export default` |
| Props interface | Always define `ComponentNameProps` |
| Hooks at top level | Never inside conditions or loops |
| Keys on lists | Use stable IDs, never array index |
| Event handlers | Prefix with `handle` (handleClick, handleSubmit) |
| Custom hooks | Prefix with `use` (useAuth, useCourse) |
| Memoization | Only when measured performance issue exists |
| Effects | Minimize useEffect; prefer event handlers and query callbacks |

### File Size Limits

| Type | Max Lines |
|------|-----------|
| Component | 150 |
| Hook | 80 |
| Page | 100 (compose from feature components) |
| Service/API | 200 |
| Store | 60 |

---

## 11.4 Backend Standards (Node.js)

### Module Pattern

```typescript
// auth.routes.ts — Route definitions only
router.post('/register', validate(registerSchema), authController.register);

// auth.controller.ts — Request/response handling only
export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await authService.register(req.body);
    res.status(201).json({ data: result });
  } catch (error) {
    next(error);
  }
}

// auth.service.ts — Business logic only
export async function register(input: RegisterInput): Promise<AuthResult> {
  const existing = await db.user.findUnique({ where: { email: input.email } });
  if (existing) throw new ConflictError('Email already registered');
  // ...
}

// auth.schema.ts — Zod validation schemas
export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).regex(PASSWORD_REGEX),
  displayName: z.string().min(2).max(100),
});
```

### Error Handling

```typescript
// Custom error classes
export class AppError extends Error {
  constructor(
    public code: string,
    public statusCode: number,
    message: string,
    public details?: unknown,
  ) {
    super(message);
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string, id: string) {
    super('NOT_FOUND', 404, `${resource} not found: ${id}`);
  }
}

// Global error handler middleware
export function errorHandler(err: Error, req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: { code: err.code, message: err.message, details: err.details, requestId: req.id },
    });
  }
  logger.error({ err, requestId: req.id }, 'Unhandled error');
  return res.status(500).json({
    error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred', requestId: req.id },
  });
}
```

---

## 11.5 Python Standards (AI Service)

```python
# Follow PEP 8, use type hints everywhere
from pydantic import BaseModel, Field

class TutorChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=4000)
    context: TutorContext | None = None

class TutorChatResponse(BaseModel):
    message_id: str
    content: str
    token_count: int

# Async endpoints
@router.post("/sessions/{session_id}/chat")
async def chat(
    session_id: str,
    request: TutorChatRequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> StreamingResponse:
    ...
```

---

## 11.6 Testing Standards

### Test Pyramid

```
        ╱  E2E (5%)  ╲         Playwright — critical user flows
       ╱ Integration (25%) ╲    API endpoint tests with test DB
      ╱   Unit Tests (70%)  ╲   Functions, hooks, utilities
```

### Naming Convention

```typescript
describe('calculateLevel', () => {
  it('should return level 1 for 0 XP', () => {
    expect(calculateLevel(0)).toBe(1);
  });

  it('should return level 2 for 400 XP', () => {
    expect(calculateLevel(400)).toBe(2);
  });
});

describe('POST /api/v1/auth/register', () => {
  it('should create user and return tokens', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ email: 'test@example.com', password: 'Test1234!', displayName: 'Test' });
    expect(res.status).toBe(201);
    expect(res.body.data.accessToken).toBeDefined();
  });

  it('should return 409 for duplicate email', async () => {
    // ...
  });
});
```

### Coverage Targets

| Scope | Minimum Coverage |
|-------|-----------------|
| Shared utilities | 90% |
| API services | 80% |
| API routes (integration) | 70% |
| React hooks | 80% |
| React components | 60% (key interactions) |
| AI service | 70% |

---

## 11.7 Git Standards

### Branch Naming

```
feature/LWP-123-course-player
bugfix/LWP-456-fix-login-redirect
hotfix/critical-auth-bypass
chore/update-dependencies
```

### Commit Messages (Conventional Commits)

```
feat(auth): add Google OAuth login flow
fix(player): resume position not saving on mobile
docs(api): add quiz endpoint documentation
refactor(gamification): extract XP calculation to shared package
test(submissions): add integration tests for code grading
chore(deps): update React to 18.3
```

### PR Rules

- [ ] Title follows conventional commit format
- [ ] Description explains what and why
- [ ] Linked to issue/ticket
- [ ] All CI checks pass
- [ ] At least 1 approval required
- [ ] No direct pushes to `main`
- [ ] Squash merge preferred

---

## 11.8 Linting & Formatting

| Tool | Scope | Config |
|------|-------|--------|
| ESLint | TS/TSX | `@typescript-eslint`, `eslint-plugin-react-hooks` |
| Prettier | All files | Single quotes, trailing comma, 100 char width |
| Husky | Git hooks | Pre-commit: lint-staged |
| lint-staged | Staged files | ESLint fix + Prettier |
| commitlint | Commit messages | Conventional commits |
| Ruff | Python | Fast Python linter + formatter |

### Pre-commit Hook

```json
{
  "lint-staged": {
    "*.{ts,tsx}": ["eslint --fix", "prettier --write"],
    "*.{json,md,css}": ["prettier --write"],
    "*.py": ["ruff check --fix", "ruff format"]
  }
}
```

---

## 11.9 Code Review Checklist

- [ ] Types are correct and complete (no `any`)
- [ ] Error cases handled (not just happy path)
- [ ] No secrets or PII in code/logs
- [ ] SQL queries are parameterized (Prisma)
- [ ] User input validated (Zod schemas)
- [ ] Accessibility considered (ARIA, keyboard, contrast)
- [ ] Responsive layout tested
- [ ] No unnecessary re-renders
- [ ] API changes documented in OpenAPI/spec
- [ ] Database migration is backward-compatible
- [ ] Tests added for new logic

---

## 11.10 Performance Standards

| Metric | Target |
|--------|--------|
| Bundle size (initial) | < 200KB gzipped |
| Route chunk size | < 50KB gzipped |
| API response (p95) | < 200ms |
| Time to interactive | < 3s on 3G |
| Image format | WebP with fallback |
| Font loading | `font-display: swap` |
| List rendering | Virtualized if > 100 items |

### Bundle Rules

- Route-based code splitting (React.lazy)
- Monaco Editor loaded only on playground routes
- Lottie animations loaded on demand
- Tree-shake unused Tailwind classes (PurgeCSS)
- No entire library imports (`import { debounce } from 'lodash-es'` not `import _ from 'lodash'`)
