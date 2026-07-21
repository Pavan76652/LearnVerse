# 4. UI Component Hierarchy

## 4.1 Design System Layers

```
Layer 0: Design Tokens (CSS variables, Tailwind config)
Layer 1: Primitives (Button, Input, Card, Badge...)
Layer 2: Composites (FormField, DataTable, SearchBar...)
Layer 3: Domain Components (CourseCard, LessonPlayer, QuizWidget...)
Layer 4: Feature Pages (DashboardPage, CoursePlayerPage...)
Layer 5: Layouts (AppShell, AuthLayout, AdminLayout...)
```

---

## 4.2 Primitive Components (`components/ui/`)

| Component | Variants | Notes |
|-----------|----------|-------|
| `Button` | primary, secondary, ghost, danger, link | Loading state, icon slots |
| `IconButton` | sm, md, lg | Accessible aria-label required |
| `Input` | text, email, password, search | Error state, helper text |
| `Textarea` | — | Auto-resize option |
| `Select` | single, multi | Keyboard navigable |
| `Checkbox` | — | Indeterminate state |
| `RadioGroup` | — | — |
| `Switch` | — | For settings toggles |
| `Card` | default, glass, elevated | Glass uses backdrop-blur |
| `Badge` | success, warning, error, info | — |
| `Avatar` | sm, md, lg, xl | Image fallback initials |
| `Tooltip` | — | Radix UI primitive |
| `DropdownMenu` | — | Radix UI |
| `Dialog` | sm, md, lg, fullscreen | Focus trap |
| `Sheet` | left, right | Mobile navigation |
| `Tabs` | — | Course player sections |
| `Progress` | linear, circular | XP bar, course progress |
| `Skeleton` | text, card, avatar | Loading placeholders |
| `Spinner` | sm, md, lg | — |
| `Toast` | success, error, info | Via Sonner |
| `Separator` | horizontal, vertical | — |
| `ScrollArea` | — | Custom scrollbar styling |

---

## 4.3 Layout Components (`components/layout/`)

```
AppShell
├── TopNav
│   ├── Logo
│   ├── GlobalSearch (Command palette — Cmd+K)
│   ├── NotificationBell
│   ├── ThemeToggle
│   └── UserMenu
├── Sidebar (collapsible)
│   ├── NavItem[]
│   └── LearningPathProgress (mini)
├── MainContent (scrollable)
└── AITutorFAB (floating action button)

AuthLayout
├── BrandPanel (left — illustration + tagline)
└── AuthFormPanel (right)

CoursePlayerLayout
├── LessonSidebar (module/lesson tree)
├── LessonContent (unit renderer)
├── LessonToolbar (bookmark, notes, AI tutor)
└── LessonNavigation (prev/next)

AdminLayout
├── AdminSidebar
└── AdminContent
```

---

## 4.4 Domain Components (`components/domain/`)

### Course Domain

```
CourseCard
├── CourseThumbnail
├── CourseMeta (difficulty, duration, rating)
├── ProgressRing
└── EnrollButton

CourseGrid
└── CourseCard[]

LearningPathMap
├── PathNode (course)
└── PathConnector (animated line)

ModuleAccordion
└── LessonListItem[]
```

### Lesson Player Domain

```
LessonPlayer
├── UnitRenderer (switches on unit.type)
│   ├── IntroBlock
│   ├── ObjectivesBlock
│   ├── AnimationBlock (Lottie)
│   ├── DiagramBlock (SVG/Mermaid)
│   ├── FlowchartBlock
│   ├── AnalogyBlock
│   ├── CheatSheetBlock
│   ├── CodeExampleBlock
│   ├── PlaygroundBlock
│   │   ├── MonacoEditor
│   │   ├── LanguageSelector
│   │   ├── RunButton
│   │   └── OutputPanel
│   ├── ExerciseBlock
│   ├── QuizBlock
│   │   ├── QuestionCard
│   │   ├── MCQOptions
│   │   ├── CodeQuestion
│   │   └── QuizResults
│   ├── FlashcardBlock
│   ├── AssignmentBlock
│   ├── MiniProjectBlock
│   ├── InterviewQABlock
│   └── RevisionBlock
├── UnitProgressBar
└── CompletionCelebration (confetti + XP)
```

### AI Tutor Domain

```
AITutorPanel
├── TutorHeader (session title, close)
├── MessageList
│   ├── UserMessage
│   ├── AssistantMessage (markdown + code highlighting)
│   └── TypingIndicator
├── SuggestedPrompts
└── TutorInput (multiline, send, voice future)
```

### Gamification Domain

```
XPBar
LevelBadge
StreakCounter
AchievementCard
AchievementModal (unlock animation)
LeaderboardTable
├── RankCell
├── UserCell
└── XPCell
```

### Certificate Domain

```
CertificateCard
CertificateViewer (PDF embed)
ShareCertificateButton
```

---

## 4.5 Page Component Tree

### Landing Page

```
LandingPage
├── HeroSection
│   ├── Headline ("Learn Anything. Master Everything.")
│   ├── CTAButtons (Start Learning, Browse Courses)
│   └── HeroAnimation (Lottie)
├── StatsBar (10M+ learners, 30+ courses...)
├── LearningPathPreview (interactive DAG visualization)
├── FeaturesGrid
│   ├── FeatureCard (AI Tutor)
│   ├── FeatureCard (Interactive Coding)
│   ├── FeatureCard (Gamification)
│   └── FeatureCard (Certificates)
├── CoursesPreview (top 6 courses)
├── TestimonialsCarousel
├── PricingSection (future)
└── Footer
```

### Dashboard Page

```
DashboardPage
├── WelcomeBanner (streak, level, daily goal)
├── ContinueLearning (last lesson card)
├── MyCoursesGrid
├── DailyChallenge
├── RecentAchievements
├── LeaderboardSnippet
└── RecommendedCourses
```

### Course Catalog Page

```
CoursesPage
├── PageHeader + SearchFilter
├── FilterSidebar
│   ├── CategoryFilter
│   ├── DifficultyFilter
│   └── DurationFilter
└── CourseGrid
```

### Course Detail Page

```
CourseDetailPage
├── CourseHero (thumbnail, title, enroll CTA)
├── CourseTabs
│   ├── OverviewTab (objectives, prerequisites)
│   ├── CurriculumTab (ModuleAccordion)
│   ├── ReviewsTab (future)
│   └── InstructorTab (future)
└── StickyEnrollBar (mobile)
```

### Course Player Page

```
CoursePlayerPage
└── CoursePlayerLayout
    └── LessonPlayer
```

### Profile Page

```
ProfilePage
├── ProfileHeader (avatar, name, level, join date)
├── StatsGrid (XP, courses, streak, rank)
├── AchievementGallery
├── CertificateGallery
└── ActivityHeatmap (GitHub-style)
```

### Settings Page

```
SettingsPage
├── SettingsSidebar (Account, Appearance, Notifications, Privacy)
└── SettingsPanel (dynamic per section)
```

### Admin Panel

```
AdminDashboard
├── StatsCards (users, enrollments, completions)
├── ChartsRow (signups, active users, popular courses)
└── RecentActivity

AdminCourses
├── CourseTable (CRUD)
└── CourseEditor
    ├── MetadataForm
    ├── ModuleEditor
    └── LessonEditor
        └── UnitBlockEditor (drag-and-drop ordering)
```

---

## 4.6 Component Composition Rules

1. **Primitives never import domain components**
2. **Domain components may compose primitives + other domain components**
3. **Pages compose domain components only** — no direct primitive usage except layout wrappers
4. **All interactive elements** must have focus styles and keyboard support
5. **All images** use `loading="lazy"` except above-fold hero
6. **Animations** respect `prefers-reduced-motion`

---

## 4.7 Responsive Breakpoints

| Token | Width | Layout Changes |
|-------|-------|----------------|
| `sm` | 640px | Single column cards |
| `md` | 768px | Sidebar collapses to sheet |
| `lg` | 1024px | Full sidebar visible |
| `xl` | 1280px | Max content width 1280px centered |
| `2xl` | 1536px | Wider course player split |

---

## 4.8 Theme Architecture

```typescript
// ThemeProvider manages:
type Theme = 'light' | 'dark' | 'system';

// CSS variables switch via [data-theme="dark"] on <html>
// Tailwind: dark: prefix for all dark variants
// Glassmorphism only in dark mode + hero sections
```

### Color Usage Map

| Element | Light | Dark |
|---------|-------|------|
| Page background | `#F8FAFC` | `#0F172A` |
| Card background | `#FFFFFF` | `#1E293B` |
| Primary CTA | `#2563EB` | `#3B82F6` |
| Text primary | `#0F172A` | `#F1F5F9` |
| Text muted | `#64748B` | `#94A3B8` |
| Glass card | `white/70 + blur` | `slate-900/40 + blur` |

---

## 4.9 Animation Inventory

| Animation | Library | Trigger |
|-----------|---------|---------|
| Page transitions | Framer Motion | Route change |
| Card hover lift | Framer Motion | `whileHover` |
| Lesson unit enter | Framer Motion | `AnimatePresence` |
| Lottie lesson animations | lottie-react | Unit render |
| XP gain popup | Framer Motion | Unit completion |
| Achievement unlock | Framer Motion + Lottie | Achievement earned |
| Streak fire | CSS + Lottie | Daily login |
| Learning path connectors | SVG + Framer Motion | Scroll into view |
| Skeleton shimmer | Tailwind animate | Loading states |

---

## 4.10 Accessibility Checklist (Per Component)

- [ ] Semantic HTML (`<nav>`, `<main>`, `<article>`, `<button>`)
- [ ] ARIA labels on icon-only buttons
- [ ] Focus trap in modals/dialogs
- [ ] `aria-live` regions for toasts and AI streaming
- [ ] Color contrast ≥ 4.5:1 (WCAG AA)
- [ ] Keyboard navigation for course player (J/K next/prev)
- [ ] Screen reader announcements for quiz results
- [ ] Skip-to-content link in AppShell
