# 8. State Management Strategy

## 8.1 Philosophy

**Server state and client state are separate concerns.**

| State Type | Tool | Examples |
|------------|------|----------|
| Server state | TanStack Query v5 | Courses, progress, user data, leaderboards |
| Client UI state | Zustand | Theme, sidebar open, player position, tutor panel |
| Form state | React Hook Form | Login, settings, quiz answers (local) |
| URL state | React Router | Filters, pagination, active lesson |
| Ephemeral | React `useState` | Modals open, hover states, input focus |

**No Redux.** The combination of TanStack Query + Zustand + URL state covers all cases without boilerplate.

---

## 8.2 TanStack Query (Server State)

### Query Key Convention

```typescript
// Hierarchical keys for precise invalidation
const queryKeys = {
  auth: {
    me: ['auth', 'me'] as const,
  },
  courses: {
    all: ['courses'] as const,
    list: (filters: CourseFilters) => ['courses', 'list', filters] as const,
    detail: (slug: string) => ['courses', 'detail', slug] as const,
    curriculum: (slug: string) => ['courses', 'curriculum', slug] as const,
    learningPath: ['courses', 'learning-path'] as const,
  },
  lessons: {
    detail: (id: string) => ['lessons', id] as const,
  },
  progress: {
    all: ['progress'] as const,
    course: (courseId: string) => ['progress', 'course', courseId] as const,
    unit: (unitId: string) => ['progress', 'unit', unitId] as const,
  },
  enrollments: {
    all: ['enrollments'] as const,
  },
  dashboard: ['dashboard'] as const,
  gamification: {
    profile: ['gamification', 'profile'] as const,
    achievements: ['gamification', 'achievements'] as const,
  },
  leaderboards: {
    list: (period: string, scope: string) => ['leaderboards', period, scope] as const,
  },
  notifications: {
    all: ['notifications'] as const,
    unreadCount: ['notifications', 'unread-count'] as const,
  },
  bookmarks: ['bookmarks'] as const,
  certificates: ['certificates'] as const,
  aiTutor: {
    sessions: ['ai-tutor', 'sessions'] as const,
    session: (id: string) => ['ai-tutor', 'session', id] as const,
  },
};
```

### Stale Time Configuration

| Data Type | staleTime | Reason |
|-----------|-----------|--------|
| Course catalog | 5 min | Rarely changes |
| Course detail | 5 min | Rarely changes |
| Lesson content | 10 min | Immutable after publish |
| User profile | 1 min | May change in settings |
| Progress | 0 (always fresh) | Must reflect latest |
| Dashboard | 30 sec | Aggregated, changes often |
| Leaderboards | 1 min | Updated every 5 min server-side |
| Notifications | 30 sec | Real-time via WebSocket invalidation |

### Mutation Patterns

```typescript
// Optimistic update example: mark unit complete
const completeUnit = useMutation({
  mutationFn: (unitId: string) => api.post(`/progress/units/${unitId}/complete`),
  onMutate: async (unitId) => {
    await queryClient.cancelQueries({ queryKey: queryKeys.progress.course(courseId) });
    const previous = queryClient.getQueryData(queryKeys.progress.course(courseId));
    queryClient.setQueryData(queryKeys.progress.course(courseId), (old) => ({
      ...old,
      units: old.units.map(u => u.id === unitId ? { ...u, status: 'completed' } : u),
    }));
    return { previous };
  },
  onError: (_err, _unitId, context) => {
    queryClient.setQueryData(queryKeys.progress.course(courseId), context?.previous);
  },
  onSettled: () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.progress.course(courseId) });
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
    queryClient.invalidateQueries({ queryKey: queryKeys.gamification.profile });
  },
});
```

### Cache Invalidation Map

| Action | Invalidates |
|--------|-------------|
| Complete unit | progress, dashboard, gamification |
| Submit quiz | progress, gamification |
| Enroll in course | enrollments, dashboard |
| Update profile | auth.me, dashboard |
| Earn achievement | gamification (via WebSocket) |
| New notification | notifications (via WebSocket) |

---

## 8.3 Zustand Stores (Client State)

### `ui.store.ts` — Global UI

```typescript
interface UIStore {
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;
  commandPaletteOpen: boolean;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setCommandPaletteOpen: (open: boolean) => void;
}
```

### `player.store.ts` — Course Player

```typescript
interface PlayerStore {
  activeUnitIndex: number;
  isTutorOpen: boolean;
  isNotesOpen: boolean;
  timeSpentSeconds: number;
  setActiveUnitIndex: (index: number) => void;
  toggleTutor: () => void;
  toggleNotes: () => void;
  incrementTime: () => void;
  reset: () => void;
}
```

### `tutor.store.ts` — AI Tutor

```typescript
interface TutorStore {
  activeSessionId: string | null;
  isStreaming: boolean;
  streamingContent: string;
  setActiveSession: (id: string | null) => void;
  appendStreamContent: (token: string) => void;
  clearStream: () => void;
  setIsStreaming: (streaming: boolean) => void;
}
```

### Zustand Rules

1. One store per domain concern (not one mega-store)
2. No server data in Zustand — use TanStack Query
3. Persist only user preferences to localStorage (theme, sidebar state)
4. Reset player store on lesson navigation

---

## 8.4 URL State (React Router)

State that should be shareable or bookmarkable lives in the URL:

| State | URL Pattern |
|-------|-------------|
| Active lesson | `/learn/:courseSlug/:lessonSlug` |
| Course filters | `/courses?category=web&difficulty=beginner` |
| Search query | `/search?q=javascript` |
| Admin section | `/admin/courses/:id/edit` |
| Leaderboard period | `/leaderboards?period=weekly` |

---

## 8.5 Auth State

```typescript
// AuthProvider manages:
interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  accessToken: string | null;
}

// Token storage:
// - accessToken: in-memory (NOT localStorage — XSS protection)
// - refreshToken: HTTP-only secure cookie (set by API)

// Flow:
// 1. Login → receive accessToken in response body + refreshToken in cookie
// 2. Store accessToken in React state (via AuthProvider)
// 3. Axios interceptor attaches Bearer token to requests
// 4. On 401 → call /auth/refresh → get new accessToken
// 5. On refresh failure → redirect to login
```

---

## 8.6 WebSocket State Integration

```typescript
// WebSocket events trigger TanStack Query invalidations:
socket.on('notification', () => {
  queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all });
  queryClient.invalidateQueries({ queryKey: queryKeys.notifications.unreadCount });
});

socket.on('achievement:unlocked', (data) => {
  queryClient.invalidateQueries({ queryKey: queryKeys.gamification.achievements });
  // Show achievement modal via ui store
  uiStore.getState().showAchievementModal(data.achievement);
});

socket.on('submission:graded', (data) => {
  queryClient.invalidateQueries({ queryKey: ['submissions', data.submissionId] });
});
```

---

## 8.7 Form State

| Form | Library | Persistence |
|------|---------|-------------|
| Login/Register | React Hook Form + Zod | None |
| Settings | React Hook Form + Zod | Save on submit |
| Quiz answers | React Hook Form | Local until submit |
| Notes editor | TipTap | Auto-save (debounced 2s) → API |
| Code playground | Monaco onChange | Auto-save draft to localStorage |
| Admin content editor | React Hook Form | Save on explicit action |

---

## 8.8 Backend State (Redis)

| State | Storage | TTL |
|-------|---------|-----|
| Refresh token metadata | Redis + PostgreSQL | 7 days |
| Rate limit counters | Redis | Per window |
| API response cache | Redis | 60s-5min |
| AI conversation context | Redis | 30 min |
| AI daily token budget | Redis | 24 hours |
| Leaderboard snapshot | Redis | 5 min |
| Active WebSocket sessions | Redis Pub/Sub | Connection lifetime |

---

## 8.9 State Flow Diagram

```mermaid
flowchart TB
  subgraph Client["Browser"]
    URL["URL State (Router)"]
    ZS["Zustand (UI State)"]
    TQ["TanStack Query (Server Cache)"]
    MEM["In-Memory (Auth Token)"]
    LS["localStorage (Preferences, Drafts)"]
  end

  subgraph Server["Backend"]
    API["Express API"]
    REDIS["Redis Cache"]
    PG["PostgreSQL"]
  end

  URL --> TQ
  ZS --> TQ
  TQ -->|"fetch/mutate"| API
  MEM -->|"Bearer header"| API
  API --> REDIS
  API --> PG
  REDIS -->|"cache miss"| PG
  LS -->|"theme, drafts"| ZS
```

---

## 8.9 Performance Optimizations

| Technique | Application |
|-----------|-------------|
| `select` in useQuery | Extract only needed fields to prevent re-renders |
| `placeholderData: keepPreviousData` | Pagination without flicker |
| Prefetch on hover | Course cards prefetch detail on mouseenter |
| Parallel queries | Dashboard fetches 4 queries in parallel |
| `enabled` flag | Don't fetch progress until authenticated |
| Query deduplication | TanStack Query auto-deduplicates identical requests |
| Background refetch | `refetchOnWindowFocus` for progress data |
