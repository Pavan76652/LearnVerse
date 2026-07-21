# Version 1 Readiness Audit — LearnVerse
**Date:** 2026-07-20  
**Scope:** Full monorepo (apps/web, apps/api, apps/ai, packages/*)  
**Constraint:** No new product features; fix & harden for production readiness.

---

## Verdict

**LearnVerse is V1-capable** after the hardening pass below. Core architecture (feature folders, Express modules, design system, React Query + Zustand, role-based route guards) is sound. Remaining gaps are **documented architectural debt**, not blockers for a controlled V1 launch.

---

## What was fixed in this audit

### Security
| Fix | Detail |
|-----|--------|
| Media content URLs | HMAC signed `exp`/`sig` query params; unsigned allowed only in non-production |
| Swagger | Disabled in production unless `ENABLE_SWAGGER=true` |
| Auth refresh | Behind `authRateLimiter` |
| Notifications create | HTTP `POST` is **admin-only**; emitters still use the service |
| Notification `actionUrl` | Relative paths only (`/` …); UI also sanitizes |
| Lesson workspace | Requires course enrollment (admins exempt); drafts filtered for learners |
| Content-engine reads | Draft blocks/sections hidden from non-admins |
| Lesson templates list | Requires authentication |
| Mermaid | `securityLevel: 'strict'`; SVG node append instead of raw `innerHTML` dump |
| AI code sandbox | Host exec blocked in production unless `ALLOW_HOST_CODE_EXEC=true` |

### Dead code removed
- `CourseCard.tsx`, `CatalogCourseCard.tsx` (unused duplicates)
- Entire unused `challenge-engine` and `hint-engine` features

### Consistency / DX
- README package inventory updated
- Admin analytics sample fallback **dev-only** (no mock KPIs in production builds)
- `.env.example` documents `ENABLE_SWAGGER` and `ALLOW_HOST_CODE_EXEC`

---

## Audit matrix

| Area | Status | Notes |
|------|--------|-------|
| Folder structure | Good | apps + packages; Prisma under `apps/api/prisma` |
| Naming consistency | Fair | `lesson-template` vs `lesson-templates`; mixed hook casing |
| Component reusability | Good | Strong `@learnverse/ui` + feature modules |
| Design system usage | Good | Shells/admin solid; some engines are Tailwind-first |
| Duplicate components | Improved | Dead cards/engines removed; visual `*-engine` vs package still overlap |
| Performance | Good | React Query, lazy routes, memoized notification rows |
| Authentication | Good | JWT + refresh cookie + Zustand session |
| Admin panel | Good | `AdminRoute` + API `requireAdmin` |
| CMS | Good | Admin-gated; draft leak closed for learners |
| Lesson engine | Fair | Dual Master Lesson vs Content Engine remains |
| Story / Visual / Interactive | Good | Strong a11y; visual stacks still overlapping |
| Student Intelligence | Good | Admin-only API + UI |
| Notification system | Good | Hardened create + action URLs |
| Route protection | Good | `ProtectedRoute` / `AdminRoute` |
| State management | Good | RQ + Zustand; empty global `stores/` not present |
| API layer | Good | Zod validation, modules, `/api/v1` |
| Error / loading | Good | Page states + skeletons on major surfaces |
| Accessibility | Good | Focus traps, live regions on newer surfaces |
| Responsive | Good | Admin + notification panels use safe-area |
| Security | Improved | See fixes; JWT remains HS256 (doc mismatch) |
| Build performance | Good | Turborepo; run typecheck/build to verify |

---

## Known architectural debt (do not block V1; schedule post-V1)

1. **Dual lesson runtimes** — Master Lesson (static/local) vs Content Engine (CMS). Converge later.
2. **Visual rendering stacks** — `@learnverse/visualization` + feature `*-engine` folders + Mermaid in blocks.
3. **JWT HS256 vs docs RS256** — rotate to RS256 when ops ready; secrets already length-validated.
4. **Host-process code sandbox** — replace with container/gVisor/WASM for real multi-tenant prod.
5. **`cn` in both `@learnverse/ui` and `@learnverse/utils`** — identical; consolidate when convenient.
6. **Preview-only engines** — flowchart/mindmap/timeline mainly on `/lesson-template-preview`.

---

## Production checklist before go-live

- [ ] Replace all `change-me` secrets; rotate JWT + AI service secret
- [ ] Set `NODE_ENV=production`; leave Swagger off unless needed
- [ ] Do **not** set `ALLOW_HOST_CODE_EXEC` until a real sandbox exists
- [ ] Confirm CORS origins are exact production domains
- [ ] Run `pnpm db:migrate` / `db:push` for Notification + Announcement tables
- [ ] Run `pnpm typecheck` and `pnpm build` in CI
