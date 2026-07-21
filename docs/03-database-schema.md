# 3. Database Schema

**Database:** PostgreSQL 15+ (Supabase)  
**ORM:** Prisma (Node API) + SQLAlchemy async (AI service)  
**Conventions:** `snake_case` tables/columns, UUID primary keys, `timestamptz` for all dates

---

## 3.1 Entity Relationship Overview

```mermaid
erDiagram
  users ||--o{ enrollments : has
  users ||--o{ progress : tracks
  users ||--o{ submissions : makes
  users ||--o{ quiz_attempts : takes
  users ||--o{ ai_tutor_sessions : chats
  users ||--o{ user_achievements : earns
  users ||--o{ bookmarks : saves
  users ||--o{ notes : writes
  users ||--o{ certificates : receives
  users ||--o{ notifications : receives

  courses ||--o{ modules : contains
  modules ||--o{ lessons : contains
  lessons ||--o{ learning_units : contains
  courses ||--o{ enrollments : enrolled_in
  learning_units ||--o{ progress : completed

  courses ||--o{ course_prerequisites : requires
  quizzes ||--o{ quiz_questions : has
  quizzes ||--o{ quiz_attempts : attempted
```

---

## 3.2 Core Tables

### `users`

```sql
CREATE TABLE users (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email           VARCHAR(255) NOT NULL UNIQUE,
  email_verified  BOOLEAN NOT NULL DEFAULT FALSE,
  password_hash   VARCHAR(255),                    -- NULL for OAuth-only users
  username          VARCHAR(50) UNIQUE,
  display_name    VARCHAR(100) NOT NULL,
  avatar_url      TEXT,
  bio             TEXT,
  role            VARCHAR(20) NOT NULL DEFAULT 'student'
                  CHECK (role IN ('student','instructor','admin','super_admin')),
  oauth_provider  VARCHAR(20) CHECK (oauth_provider IN ('google','github')),
  oauth_id        VARCHAR(255),
  timezone        VARCHAR(50) DEFAULT 'UTC',
  locale          VARCHAR(10) DEFAULT 'en',
  theme           VARCHAR(10) DEFAULT 'system' CHECK (theme IN ('light','dark','system')),
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  last_login_at   TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at      TIMESTAMPTZ,                       -- Soft delete

  UNIQUE (oauth_provider, oauth_id)
);

CREATE INDEX idx_users_email ON users(email) WHERE deleted_at IS NULL;
CREATE INDEX idx_users_role ON users(role);
```

### `refresh_tokens`

```sql
CREATE TABLE refresh_tokens (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash  VARCHAR(255) NOT NULL UNIQUE,
  expires_at  TIMESTAMPTZ NOT NULL,
  revoked_at  TIMESTAMPTZ,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  user_agent  TEXT,
  ip_address  INET
);

CREATE INDEX idx_refresh_tokens_user ON refresh_tokens(user_id);
```

### `user_profiles` (gamification & stats)

```sql
CREATE TABLE user_profiles (
  user_id         UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  xp_total        INTEGER NOT NULL DEFAULT 0,
  level           INTEGER NOT NULL DEFAULT 1,
  streak_current  INTEGER NOT NULL DEFAULT 0,
  streak_longest  INTEGER NOT NULL DEFAULT 0,
  last_active_date DATE,
  courses_completed INTEGER NOT NULL DEFAULT 0,
  lessons_completed INTEGER NOT NULL DEFAULT 0,
  total_study_minutes INTEGER NOT NULL DEFAULT 0,
  leaderboard_opt_in BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

---

## 3.3 Course Content Tables

### `courses`

```sql
CREATE TABLE courses (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug            VARCHAR(100) NOT NULL UNIQUE,
  title           VARCHAR(200) NOT NULL,
  subtitle        VARCHAR(300),
  description     TEXT NOT NULL,
  thumbnail_url   TEXT,
  difficulty      VARCHAR(20) NOT NULL CHECK (difficulty IN ('beginner','intermediate','advanced','expert')),
  category        VARCHAR(50) NOT NULL,              -- e.g. 'web', 'data-science', 'ai'
  estimated_hours DECIMAL(5,1),
  sort_order      INTEGER NOT NULL DEFAULT 0,
  is_published    BOOLEAN NOT NULL DEFAULT FALSE,
  is_free         BOOLEAN NOT NULL DEFAULT TRUE,
  content_version INTEGER NOT NULL DEFAULT 1,
  search_vector   TSVECTOR,
  metadata        JSONB NOT NULL DEFAULT '{}',     -- learning outcomes, tools required
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  published_at    TIMESTAMPTZ
);

CREATE INDEX idx_courses_slug ON courses(slug);
CREATE INDEX idx_courses_published ON courses(is_published, sort_order);
CREATE INDEX idx_courses_search ON courses USING GIN(search_vector);
```

### `course_prerequisites`

```sql
CREATE TABLE course_prerequisites (
  course_id           UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  prerequisite_id     UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  is_required         BOOLEAN NOT NULL DEFAULT TRUE,
  PRIMARY KEY (course_id, prerequisite_id)
);
```

### `modules`

```sql
CREATE TABLE modules (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id   UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  slug        VARCHAR(100) NOT NULL,
  title       VARCHAR(200) NOT NULL,
  description TEXT,
  sort_order  INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (course_id, slug)
);

CREATE INDEX idx_modules_course ON modules(course_id, sort_order);
```

### `lessons`

```sql
CREATE TABLE lessons (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id       UUID NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
  slug            VARCHAR(100) NOT NULL,
  title           VARCHAR(200) NOT NULL,
  description     TEXT,
  sort_order      INTEGER NOT NULL DEFAULT 0,
  estimated_minutes INTEGER DEFAULT 15,
  is_published    BOOLEAN NOT NULL DEFAULT FALSE,
  search_vector   TSVECTOR,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (module_id, slug)
);

CREATE INDEX idx_lessons_module ON lessons(module_id, sort_order);
```

### `learning_units`

```sql
CREATE TABLE learning_units (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id       UUID NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  slug            VARCHAR(100) NOT NULL,
  type            VARCHAR(30) NOT NULL CHECK (type IN (
                    'intro','objectives','animation','diagram','flowchart',
                    'analogy','cheatsheet','code_example','playground',
                    'exercise','quiz','flashcard','assignment',
                    'mini_project','interview_qa','revision'
                  )),
  title           VARCHAR(200),
  sort_order      INTEGER NOT NULL DEFAULT 0,
  content         JSONB NOT NULL,                  -- Block-specific structured content
  metadata        JSONB NOT NULL DEFAULT '{}',
  required_for_completion BOOLEAN NOT NULL DEFAULT TRUE,
  xp_reward       INTEGER NOT NULL DEFAULT 10,
  is_published    BOOLEAN NOT NULL DEFAULT FALSE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (lesson_id, slug)
);

CREATE INDEX idx_units_lesson ON learning_units(lesson_id, sort_order);
CREATE INDEX idx_units_type ON learning_units(type);
```

---

## 3.4 Learning Progress Tables

### `enrollments`

```sql
CREATE TABLE enrollments (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id       UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  status          VARCHAR(20) NOT NULL DEFAULT 'active'
                  CHECK (status IN ('active','completed','paused','dropped')),
  enrolled_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at    TIMESTAMPTZ,
  last_accessed_at TIMESTAMPTZ,
  progress_percent DECIMAL(5,2) NOT NULL DEFAULT 0,

  UNIQUE (user_id, course_id)
);

CREATE INDEX idx_enrollments_user ON enrollments(user_id);
CREATE INDEX idx_enrollments_course ON enrollments(course_id);
```

### `progress`

```sql
CREATE TABLE progress (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  learning_unit_id UUID NOT NULL REFERENCES learning_units(id) ON DELETE CASCADE,
  status          VARCHAR(20) NOT NULL DEFAULT 'not_started'
                  CHECK (status IN ('not_started','in_progress','completed')),
  score           DECIMAL(5,2),                    -- For quizzes/exercises
  time_spent_seconds INTEGER NOT NULL DEFAULT 0,
  attempts        INTEGER NOT NULL DEFAULT 0,
  completed_at    TIMESTAMPTZ,
  last_position   JSONB,                           -- Resume state for player
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (user_id, learning_unit_id)
);

CREATE INDEX idx_progress_user ON progress(user_id);
CREATE INDEX idx_progress_unit ON progress(learning_unit_id);
CREATE INDEX idx_progress_user_status ON progress(user_id, status);
```

### `submissions`

```sql
CREATE TABLE submissions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  learning_unit_id UUID NOT NULL REFERENCES learning_units(id) ON DELETE CASCADE,
  code            TEXT NOT NULL,
  language        VARCHAR(30) NOT NULL,
  status          VARCHAR(20) NOT NULL DEFAULT 'pending'
                  CHECK (status IN ('pending','running','passed','failed','error')),
  score           DECIMAL(5,2),
  test_results    JSONB,                           -- Per-test pass/fail details
  ai_feedback     TEXT,
  execution_time_ms INTEGER,
  submitted_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  graded_at       TIMESTAMPTZ
);

CREATE INDEX idx_submissions_user ON submissions(user_id);
CREATE INDEX idx_submissions_unit ON submissions(learning_unit_id);
```

---

## 3.5 Quiz Tables

### `quizzes`

```sql
CREATE TABLE quizzes (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  learning_unit_id UUID NOT NULL UNIQUE REFERENCES learning_units(id) ON DELETE CASCADE,
  title           VARCHAR(200) NOT NULL,
  passing_score   DECIMAL(5,2) NOT NULL DEFAULT 70,
  time_limit_seconds INTEGER,
  max_attempts    INTEGER,                         -- NULL = unlimited
  shuffle_questions BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### `quiz_questions`

```sql
CREATE TABLE quiz_questions (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id     UUID NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  type        VARCHAR(20) NOT NULL CHECK (type IN ('mcq','multi_select','true_false','code','fill_blank')),
  question    TEXT NOT NULL,
  options     JSONB,                               -- For MCQ types
  correct_answer JSONB NOT NULL,
  explanation TEXT,
  points      INTEGER NOT NULL DEFAULT 1,
  sort_order  INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX idx_quiz_questions_quiz ON quiz_questions(quiz_id, sort_order);
```

### `quiz_attempts`

```sql
CREATE TABLE quiz_attempts (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  quiz_id     UUID NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  answers     JSONB NOT NULL,
  score       DECIMAL(5,2) NOT NULL,
  passed      BOOLEAN NOT NULL,
  time_taken_seconds INTEGER,
  started_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

CREATE INDEX idx_quiz_attempts_user ON quiz_attempts(user_id);
```

---

## 3.6 AI Tables

### `ai_tutor_sessions`

```sql
CREATE TABLE ai_tutor_sessions (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id   UUID REFERENCES lessons(id) ON DELETE SET NULL,
  course_id   UUID REFERENCES courses(id) ON DELETE SET NULL,
  title       VARCHAR(200),
  context     JSONB NOT NULL DEFAULT '{}',
  token_count INTEGER NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ai_sessions_user ON ai_tutor_sessions(user_id);
```

### `ai_messages`

```sql
CREATE TABLE ai_messages (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id  UUID NOT NULL REFERENCES ai_tutor_sessions(id) ON DELETE CASCADE,
  role        VARCHAR(20) NOT NULL CHECK (role IN ('user','assistant','system')),
  content     TEXT NOT NULL,
  metadata    JSONB NOT NULL DEFAULT '{}',         -- model, tokens, sources
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ai_messages_session ON ai_messages(session_id, created_at);
```

### `content_embeddings` (RAG)

```sql
CREATE TABLE content_embeddings (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_type VARCHAR(30) NOT NULL,                -- 'lesson', 'unit', 'course'
  source_id   UUID NOT NULL,
  chunk_index INTEGER NOT NULL DEFAULT 0,
  content     TEXT NOT NULL,
  embedding   VECTOR(1536),                        -- pgvector extension
  metadata    JSONB NOT NULL DEFAULT '{}',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_embeddings_source ON content_embeddings(source_type, source_id);
-- CREATE INDEX idx_embeddings_vector ON content_embeddings USING ivfflat (embedding vector_cosine_ops);
```

---

## 3.7 Gamification Tables

### `achievements`

```sql
CREATE TABLE achievements (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug        VARCHAR(100) NOT NULL UNIQUE,
  title       VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  icon_url    TEXT,
  xp_bonus    INTEGER NOT NULL DEFAULT 0,
  criteria    JSONB NOT NULL,                      -- Rule definition
  rarity      VARCHAR(20) DEFAULT 'common' CHECK (rarity IN ('common','rare','epic','legendary')),
  is_active   BOOLEAN NOT NULL DEFAULT TRUE
);
```

### `user_achievements`

```sql
CREATE TABLE user_achievements (
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  achievement_id  UUID NOT NULL REFERENCES achievements(id) ON DELETE CASCADE,
  earned_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, achievement_id)
);
```

### `leaderboard_entries`

```sql
CREATE TABLE leaderboard_entries (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  period      VARCHAR(20) NOT NULL CHECK (period IN ('weekly','monthly','all_time')),
  scope       VARCHAR(20) NOT NULL DEFAULT 'global' CHECK (scope IN ('global','course')),
  scope_id    UUID,                                -- course_id when scope='course'
  xp          INTEGER NOT NULL DEFAULT 0,
  rank        INTEGER,
  period_start DATE NOT NULL,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (user_id, period, scope, scope_id, period_start)
);

CREATE INDEX idx_leaderboard_period ON leaderboard_entries(period, scope, period_start, xp DESC);
```

### `xp_transactions`

```sql
CREATE TABLE xp_transactions (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount      INTEGER NOT NULL,
  source      VARCHAR(50) NOT NULL,                -- 'lesson_complete', 'quiz_pass', 'streak'
  source_id   UUID,
  description TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_xp_user ON xp_transactions(user_id, created_at DESC);
```

---

## 3.8 User Content Tables

### `bookmarks`

```sql
CREATE TABLE bookmarks (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  target_type VARCHAR(20) NOT NULL CHECK (target_type IN ('course','lesson','unit')),
  target_id   UUID NOT NULL,
  note        TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (user_id, target_type, target_id)
);
```

### `notes`

```sql
CREATE TABLE notes (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id   UUID NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  content     TEXT NOT NULL,                       -- Markdown or TipTap JSON
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notes_user_lesson ON notes(user_id, lesson_id);
```

---

## 3.9 Certificates

### `certificates`

```sql
CREATE TABLE certificates (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id       UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  certificate_number VARCHAR(50) NOT NULL UNIQUE,
  verification_code VARCHAR(20) NOT NULL UNIQUE,
  pdf_url         TEXT,
  issued_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  metadata        JSONB NOT NULL DEFAULT '{}',     -- Final score, completion date

  UNIQUE (user_id, course_id)
);

CREATE INDEX idx_certificates_verify ON certificates(verification_code);
```

---

## 3.10 Notifications & Analytics

### `notifications`

```sql
CREATE TABLE notifications (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type        VARCHAR(50) NOT NULL,
  title       VARCHAR(200) NOT NULL,
  body        TEXT,
  data        JSONB NOT NULL DEFAULT '{}',
  is_read     BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notifications_user ON notifications(user_id, is_read, created_at DESC);
```

### `analytics_events`

```sql
CREATE TABLE analytics_events (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID REFERENCES users(id) ON DELETE SET NULL,
  event_name  VARCHAR(100) NOT NULL,
  properties  JSONB NOT NULL DEFAULT '{}',
  session_id  VARCHAR(100),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
) PARTITION BY RANGE (created_at);

-- Monthly partitions created via migration job
CREATE INDEX idx_analytics_event_name ON analytics_events(event_name, created_at);
```

---

## 3.11 Career & Mock Interviews

### `career_roadmaps`

```sql
CREATE TABLE career_roadmaps (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug        VARCHAR(100) NOT NULL UNIQUE,
  title       VARCHAR(200) NOT NULL,
  description TEXT,
  target_role VARCHAR(100) NOT NULL,
  steps       JSONB NOT NULL,                      -- Ordered career steps with course links
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### `mock_interviews`

```sql
CREATE TABLE mock_interviews (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role        VARCHAR(100) NOT NULL,
  difficulty  VARCHAR(20) NOT NULL,
  status      VARCHAR(20) NOT NULL DEFAULT 'in_progress',
  rubric      JSONB NOT NULL,
  transcript  JSONB NOT NULL DEFAULT '[]',
  score       DECIMAL(5,2),
  feedback    TEXT,
  started_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);
```

---

## 3.12 Indexes & Performance Notes

| Pattern | Index Strategy |
|---------|----------------|
| User dashboards | Composite indexes on `(user_id, status)` |
| Course catalog | Partial index `WHERE is_published = TRUE` |
| Leaderboards | Materialized view refreshed every 5 min |
| Full-text search | GIN on `tsvector` columns |
| Vector search | IVFFlat on `content_embeddings.embedding` |
| Analytics | Monthly partitions + BRIN on `created_at` |

---

## 3.13 Redis Key Schema

| Key Pattern | TTL | Purpose |
|-------------|-----|---------|
| `session:{userId}` | 7d | Active session metadata |
| `ratelimit:{ip}:{endpoint}` | 1m | Rate limiting |
| `cache:course:{slug}` | 5m | Course metadata |
| `cache:leaderboard:{period}` | 5m | Leaderboard snapshot |
| `ai:context:{sessionId}` | 30m | Tutor conversation context |
| `ai:budget:{userId}:{date}` | 24h | Daily token budget |
| `streak:{userId}` | 48h | Streak calculation cache |
