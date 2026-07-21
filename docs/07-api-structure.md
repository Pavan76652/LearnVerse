# 7. API Structure

**Base URL:** `https://api.learnwithpavan.com/api/v1`  
**Format:** JSON | **Auth:** Bearer JWT (except public endpoints)  
**Versioning:** URL path (`/v1/`) | **Pagination:** Cursor-based

---

## 7.1 Standard Response Envelope

### Success

```json
{
  "data": { },
  "meta": {
    "requestId": "uuid",
    "timestamp": "2026-07-06T10:00:00Z"
  }
}
```

### Paginated Success

```json
{
  "data": [ ],
  "meta": {
    "requestId": "uuid",
    "pagination": {
      "cursor": "eyJpZCI6...",
      "hasMore": true,
      "total": 150
    }
  }
}
```

### Error

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input",
    "details": [
      { "field": "email", "message": "Invalid email format" }
    ],
    "requestId": "uuid"
  }
}
```

---

## 7.2 HTTP Status Codes

| Code | Usage |
|------|-------|
| 200 | Success |
| 201 | Created |
| 202 | Accepted (async processing) |
| 204 | No content (delete) |
| 400 | Validation error |
| 401 | Unauthorized (missing/invalid token) |
| 403 | Forbidden (insufficient role) |
| 404 | Not found |
| 409 | Conflict (duplicate enrollment) |
| 422 | Unprocessable entity |
| 429 | Rate limited |
| 500 | Internal server error |

---

## 7.3 Authentication Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | Public | Email registration |
| POST | `/auth/login` | Public | Email login → tokens |
| POST | `/auth/refresh` | Cookie | Refresh access token |
| POST | `/auth/logout` | Bearer | Revoke refresh token |
| POST | `/auth/forgot-password` | Public | Send reset email |
| POST | `/auth/reset-password` | Public | Reset with token |
| GET | `/auth/google` | Public | Initiate Google OAuth |
| GET | `/auth/google/callback` | Public | Google OAuth callback |
| GET | `/auth/github` | Public | Initiate GitHub OAuth |
| GET | `/auth/github/callback` | Public | GitHub OAuth callback |
| POST | `/auth/verify-email` | Public | Verify email token |

### POST `/auth/register`

```json
// Request
{
  "email": "student@example.com",
  "password": "SecurePass123!",
  "displayName": "Pavan Student"
}

// Response 201
{
  "data": {
    "user": { "id": "uuid", "email": "...", "displayName": "..." },
    "accessToken": "eyJ...",
    "expiresIn": 900
  }
}
```

### POST `/auth/login`

```json
// Request
{ "email": "student@example.com", "password": "SecurePass123!" }

// Response 200
{
  "data": {
    "user": { "id": "uuid", "email": "...", "role": "student" },
    "accessToken": "eyJ...",
    "expiresIn": 900
  }
}
// Set-Cookie: refreshToken=...; HttpOnly; Secure; SameSite=Strict
```

---

## 7.4 User Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/users/me` | Bearer | Current user profile |
| PATCH | `/users/me` | Bearer | Update profile |
| POST | `/users/me/avatar` | Bearer | Upload avatar |
| DELETE | `/users/me` | Bearer | Delete account |
| GET | `/users/:username` | Public | Public profile |
| GET | `/users/me/stats` | Bearer | Learning stats |

---

## 7.5 Course Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/courses` | Public | List courses (filterable) |
| GET | `/courses/:slug` | Public | Course detail |
| GET | `/courses/:slug/curriculum` | Public | Full module/lesson tree |
| GET | `/courses/learning-path` | Public | Learning path DAG |
| POST | `/courses` | Admin | Create course |
| PATCH | `/courses/:id` | Admin | Update course |
| DELETE | `/courses/:id` | Admin | Delete course |
| POST | `/courses/:id/publish` | Admin | Publish course |

### GET `/courses` Query Parameters

```
?category=web
&difficulty=beginner
&search=javascript
&featured=true
&cursor=eyJ...
&limit=20
```

### GET `/courses/:slug` Response

```json
{
  "data": {
    "id": "uuid",
    "slug": "javascript",
    "title": "JavaScript Mastery",
    "subtitle": "From zero to professional",
    "description": "...",
    "thumbnailUrl": "https://...",
    "difficulty": "beginner",
    "category": "web",
    "estimatedHours": 40,
    "isFree": true,
    "moduleCount": 12,
    "lessonCount": 84,
    "enrollmentCount": 15420,
    "prerequisites": [
      { "slug": "html", "title": "HTML Fundamentals", "isRequired": true }
    ],
    "metadata": {
      "learningOutcomes": ["Build interactive web apps", "..."],
      "toolsRequired": ["VS Code", "Node.js"]
    }
  }
}
```

---

## 7.6 Enrollment Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/enrollments` | Bearer | Enroll in course |
| GET | `/enrollments` | Bearer | My enrollments |
| GET | `/enrollments/:courseId` | Bearer | Enrollment detail |
| DELETE | `/enrollments/:courseId` | Bearer | Unenroll |

---

## 7.7 Lesson & Content Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/lessons/:id` | Bearer | Lesson with all units |
| GET | `/lessons/:id/units/:unitId` | Bearer | Single unit content |
| GET | `/modules/:id/lessons` | Bearer | Lessons in module |

---

## 7.8 Progress Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/progress` | Bearer | All progress (filterable) |
| GET | `/progress/course/:courseId` | Bearer | Course progress summary |
| PUT | `/progress/units/:unitId` | Bearer | Update unit progress |
| POST | `/progress/units/:unitId/complete` | Bearer | Mark unit complete |

### PUT `/progress/units/:unitId`

```json
// Request
{
  "status": "in_progress",
  "lastPosition": { "scrollY": 450, "blockIndex": 3 },
  "timeSpentSeconds": 120
}

// Response 200
{
  "data": {
    "id": "uuid",
    "status": "in_progress",
    "xpEarned": 0
  }
}
```

---

## 7.9 Submission Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/submissions` | Bearer | Submit code |
| GET | `/submissions/:id` | Bearer | Get submission result |
| GET | `/submissions` | Bearer | My submissions (filterable) |

### POST `/submissions`

```json
// Request
{
  "learningUnitId": "uuid",
  "code": "function add(a, b) { return a + b; }",
  "language": "javascript"
}

// Response 202
{
  "data": {
    "id": "uuid",
    "status": "pending",
    "pollUrl": "/api/v1/submissions/uuid"
  }
}
```

---

## 7.10 Quiz Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/quizzes/:id` | Bearer | Quiz questions (no answers) |
| POST | `/quizzes/:id/attempts` | Bearer | Submit quiz attempt |
| GET | `/quizzes/:id/attempts` | Bearer | My attempts |

---

## 7.11 AI Tutor Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/ai/tutor/sessions` | Bearer | Create tutor session |
| GET | `/ai/tutor/sessions` | Bearer | List my sessions |
| GET | `/ai/tutor/sessions/:id` | Bearer | Session with messages |
| POST | `/ai/tutor/sessions/:id/chat` | Bearer | Send message (SSE stream) |
| DELETE | `/ai/tutor/sessions/:id` | Bearer | Delete session |

### POST `/ai/tutor/sessions/:id/chat`

```
Content-Type: application/json
Accept: text/event-stream

// Request
{
  "message": "Can you explain closures in JavaScript?",
  "context": {
    "lessonId": "uuid",
    "unitId": "uuid"
  }
}

// Response (SSE stream)
event: token
data: {"content": "A closure"}

event: token
data: {"content": " is a function"}

event: done
data: {"messageId": "uuid", "tokenCount": 245}
```

---

## 7.12 Gamification Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/gamification/profile` | Bearer | XP, level, streak |
| GET | `/gamification/achievements` | Bearer | All achievements + earned |
| GET | `/gamification/xp-history` | Bearer | XP transaction log |

---

## 7.13 Leaderboard Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/leaderboards` | Bearer | Leaderboard by period/scope |
| GET | `/leaderboards/me` | Bearer | My rank across boards |

### GET `/leaderboards?period=weekly&scope=global&limit=100`

---

## 7.14 Certificate Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/certificates` | Bearer | My certificates |
| GET | `/certificates/:id` | Bearer | Certificate detail |
| GET | `/certificates/verify/:code` | Public | Verify certificate |

---

## 7.15 Bookmark & Note Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/bookmarks` | Bearer | My bookmarks |
| POST | `/bookmarks` | Bearer | Add bookmark |
| DELETE | `/bookmarks/:id` | Bearer | Remove bookmark |
| GET | `/notes/lesson/:lessonId` | Bearer | Notes for lesson |
| PUT | `/notes/lesson/:lessonId` | Bearer | Upsert note |

---

## 7.16 Search Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/search` | Public | Global search |
| GET | `/search/suggestions` | Public | Autocomplete suggestions |

---

## 7.17 Notification Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/notifications` | Bearer | List notifications |
| PATCH | `/notifications/:id/read` | Bearer | Mark as read |
| POST | `/notifications/read-all` | Bearer | Mark all as read |
| GET | `/notifications/unread-count` | Bearer | Unread count |

---

## 7.18 Dashboard Endpoint

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/dashboard` | Bearer | Aggregated dashboard data |

Returns: user stats, continue learning, enrolled courses, achievements, leaderboard snippet, recommendations.

---

## 7.19 Career & Mock Interview Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/career/roadmaps` | Public | List roadmaps |
| GET | `/career/roadmaps/:slug` | Public | Roadmap detail |
| POST | `/mock-interviews` | Bearer | Start mock interview |
| GET | `/mock-interviews` | Bearer | My interviews |
| GET | `/mock-interviews/:id` | Bearer | Interview detail |
| POST | `/mock-interviews/:id/respond` | Bearer | Send response (SSE) |

---

## 7.20 Admin Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/admin/stats` | Admin | Platform statistics |
| GET | `/admin/users` | Admin | User list (paginated) |
| PATCH | `/admin/users/:id` | Admin | Update user role/status |
| GET | `/admin/analytics` | Admin | Analytics data |
| POST | `/admin/courses/:id/modules` | Admin | Add module |
| POST | `/admin/modules/:id/lessons` | Admin | Add lesson |
| POST | `/admin/lessons/:id/units` | Admin | Add learning unit |
| PUT | `/admin/units/:id` | Admin | Update unit content |
| POST | `/admin/content/embed` | Admin | Trigger embedding generation |

---

## 7.21 WebSocket Events

**Connection:** `wss://api.learnwithpavan.com/ws?token=eyJ...`

| Event | Direction | Payload |
|-------|-----------|---------|
| `notification` | Server → Client | `{ type, title, body, data }` |
| `leaderboard:update` | Server → Client | `{ period, rank, xp }` |
| `achievement:unlocked` | Server → Client | `{ achievement }` |
| `submission:graded` | Server → Client | `{ submissionId, status, score }` |

---

## 7.22 Rate Limits

| Endpoint Group | Limit | Window |
|----------------|-------|--------|
| Auth (login/register) | 10 req | 15 min per IP |
| General API | 100 req | 1 min per user |
| AI Tutor chat | 30 req | 1 hour per user |
| Submissions | 20 req | 1 hour per user |
| Search | 60 req | 1 min per user |
| Admin | 200 req | 1 min per admin |

Rate limit headers:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1720252800
```

---

## 7.23 API Error Codes

| Code | HTTP | Description |
|------|------|-------------|
| `VALIDATION_ERROR` | 400 | Input validation failed |
| `UNAUTHORIZED` | 401 | Missing or invalid token |
| `FORBIDDEN` | 403 | Insufficient permissions |
| `NOT_FOUND` | 404 | Resource not found |
| `DUPLICATE_ENROLLMENT` | 409 | Already enrolled |
| `PREREQUISITE_NOT_MET` | 422 | Missing prerequisites |
| `RATE_LIMITED` | 429 | Too many requests |
| `AI_BUDGET_EXCEEDED` | 429 | Daily AI token limit reached |
| `INTERNAL_ERROR` | 500 | Server error |
