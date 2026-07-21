# 9. Security Strategy

## 9.1 Security Principles

1. **Defense in depth** — Multiple layers; no single point of failure
2. **Least privilege** — Users and services get minimum required access
3. **Zero trust** — Verify every request, even internal service calls
4. **Secure by default** — Safe defaults; opt-in to permissive settings
5. **Fail secure** — On error, deny access rather than grant

---

## 9.2 Authentication Security

### JWT Strategy

| Token | Storage | Lifetime | Algorithm |
|-------|---------|----------|-----------|
| Access token | In-memory (client) | 15 minutes | RS256 (asymmetric) |
| Refresh token | HTTP-only Secure cookie | 7 days | Opaque (UUID, hashed in DB) |

**Why RS256 over HS256:** Public key can be shared with services without exposing signing secret.

### Refresh Token Rotation

```
1. Client sends refresh token cookie → /auth/refresh
2. Server validates token hash in DB
3. Server revokes old refresh token
4. Server issues new access token + new refresh token
5. If revoked token is reused → invalidate ALL user sessions (theft detection)
```

### Password Security

| Requirement | Implementation |
|-------------|----------------|
| Hashing | bcrypt (cost factor 12) |
| Min length | 8 characters |
| Complexity | 1 uppercase, 1 lowercase, 1 digit, 1 special |
| Breach check | HaveIBeenPwned API (k-anonymity model) |
| Rate limit | 10 login attempts per 15 min per IP |

### OAuth Security

- State parameter for CSRF protection
- PKCE for authorization code flow
- Validate `email_verified` claim from Google
- Store minimal OAuth data (provider + provider ID only)

---

## 9.3 Authorization (RBAC)

### Roles

| Role | Permissions |
|------|-------------|
| `student` | Learn, submit, chat with tutor, view own data |
| `instructor` | Student permissions + view course analytics |
| `admin` | Instructor + CRUD all content, manage users |
| `super_admin` | Admin + system config, role assignment |

### Middleware Chain

```
Request → auth.middleware (verify JWT)
        → rbac.middleware (check role + resource ownership)
        → rate-limit.middleware
        → validate.middleware (Zod schema)
        → controller
```

### Resource Ownership

- Users can only access their own progress, submissions, notes, bookmarks
- Enrollment required to access lesson content
- Admin endpoints require `admin` or `super_admin` role
- AI service calls include signed internal JWT from API gateway

---

## 9.4 Input Validation & Sanitization

| Layer | Tool | Scope |
|-------|------|-------|
| API request body | Zod schemas | All endpoints |
| API query params | Zod schemas | Filters, pagination |
| SQL injection | Prisma (parameterized) | All DB queries |
| XSS | DOMPurify (frontend) | User-generated content (notes, bio) |
| HTML in lesson content | Sanitized at publish time | Admin-authored content |
| File uploads | MIME type validation + size limits | Avatars (5MB), media (50MB) |
| Code submissions | Length limit (50KB) + language whitelist | Playground |

---

## 9.5 API Security

### Headers (Helmet.js)

```
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 0 (disabled — CSP is better)
Strict-Transport-Security: max-age=31536000; includeSubDomains
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

### CORS

```typescript
const corsOptions = {
  origin: [
    'https://learnwithpavan.com',
    'https://www.learnwithpavan.com',
    process.env.NODE_ENV === 'development' ? 'http://localhost:5173' : '',
  ].filter(Boolean),
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};
```

### Rate Limiting

| Endpoint | Limit | Key |
|----------|-------|-----|
| Auth endpoints | 10/15min | IP |
| General API | 100/min | User ID |
| AI tutor | 30/hour | User ID |
| Code submission | 20/hour | User ID |
| File upload | 10/hour | User ID |

Implementation: `express-rate-limit` + Redis store for distributed counting.

---

## 9.6 Code Execution Sandbox

The coding playground executes user code in isolated Docker containers.

| Control | Implementation |
|---------|----------------|
| Isolation | Docker container per execution |
| Network | `--network=none` (no internet access) |
| Filesystem | Read-only root, tmpfs for /tmp |
| Memory | 128MB limit |
| CPU | 1 core, 5-second timeout |
| Processes | Max 50 processes |
| Languages | Whitelist only (js, python, sql) |
| Cleanup | Container destroyed after execution |

---

## 9.7 AI Security

| Concern | Mitigation |
|---------|------------|
| Prompt injection | System prompt hardening, input sanitization |
| Data leakage | RAG retrieves only published lesson content |
| Cost abuse | Daily token budget per user (Redis counter) |
| Harmful content | Output moderation filter (OpenAI moderation API) |
| PII in prompts | Strip email/phone patterns before sending to LLM |
| Service auth | Internal JWT between API and AI service |
| Conversation privacy | Users can only access own sessions |

---

## 9.8 Data Protection

### Encryption

| Data | At Rest | In Transit |
|------|---------|------------|
| Database | Supabase AES-256 encryption | TLS 1.3 |
| Redis | Railway encrypted volumes | TLS |
| Passwords | bcrypt hashed | TLS |
| JWT signing keys | Railway env vars (encrypted) | N/A |
| Media files | Cloudinary encrypted storage | HTTPS CDN |

### PII Handling

| Data | Classification | Retention |
|------|---------------|-----------|
| Email | PII | Account lifetime + 30 days after deletion |
| Display name | PII | Account lifetime |
| IP address | PII | 90 days (auth logs) |
| Learning progress | User data | Account lifetime |
| AI conversations | User data | Account lifetime, deletable by user |
| Analytics events | Anonymized after 180 days | 2 years |

### GDPR Compliance

- [ ] Privacy policy and terms of service
- [ ] Cookie consent banner (EU users)
- [ ] Right to access (export user data API)
- [ ] Right to deletion (soft delete + 30-day purge job)
- [ ] Data processing agreement with Supabase, Cloudinary
- [ ] Minimal data collection principle

---

## 9.9 Infrastructure Security

| Control | Implementation |
|---------|----------------|
| Secrets management | Railway env vars, never in code |
| Database access | Connection pooling, no direct public access |
| Redis access | Password auth, internal network only |
| CI/CD secrets | GitHub encrypted secrets |
| Dependency scanning | Dependabot + `npm audit` in CI |
| Container scanning | Trivy in CI pipeline |
| DDoS protection | Vercel/Railway built-in + rate limiting |
| WAF | Cloudflare (optional, Phase 6) |

---

## 9.10 Security Monitoring

| Signal | Tool | Alert Threshold |
|--------|------|-----------------|
| Failed login spikes | Custom metric | > 50/min per IP |
| 401/403 rate | API middleware | > 100/min per user |
| Unusual AI usage | Token budget tracker | > 3x daily average |
| Error rate | Sentry | > 1% of requests |
| Dependency CVEs | Dependabot | Critical/High auto-PR |
| Certificate expiry | Uptime monitor | 30 days before |

---

## 9.11 Security Checklist (Pre-Launch)

- [ ] OWASP Top 10 review completed
- [ ] Penetration test by third party
- [ ] All secrets rotated from development values
- [ ] HTTPS enforced everywhere (HSTS)
- [ ] Cookie flags verified (HttpOnly, Secure, SameSite)
- [ ] CORS origins restricted to production domains
- [ ] Rate limiting tested under load
- [ ] Sandbox escape testing completed
- [ ] SQL injection testing (automated + manual)
- [ ] XSS testing on all user input surfaces
- [ ] Auth flow tested (token theft, replay, expiry)
- [ ] Admin endpoints require proper role
- [ ] Error messages don't leak stack traces
- [ ] Logging doesn't contain PII or secrets
- [ ] Backup and recovery tested
- [ ] Incident response runbook documented

---

## 9.12 Incident Response Plan

```
1. DETECT  → Sentry alert / monitoring dashboard / user report
2. TRIAGE  → Assess severity (P0-P3), assign on-call engineer
3. CONTAIN → Block IP, revoke tokens, disable feature flag
4. FIX     → Deploy patch, verify fix
5. RECOVER → Restore service, confirm metrics normal
6. REVIEW  → Post-mortem within 48 hours, update runbook
```

| Severity | Response Time | Example |
|----------|---------------|---------|
| P0 | 15 min | Data breach, auth bypass |
| P1 | 1 hour | Sandbox escape, service down |
| P2 | 4 hours | Rate limit bypass, XSS found |
| P3 | 24 hours | Low-severity CVE in dependency |
