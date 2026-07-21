# Python Mastery Curriculum

The world's most comprehensive Python curriculum for Learnverse.

## Structure

```
Course (python-mastery)
 └── 22 Modules
      └── Chapters
           └── Lessons (429 total)
                └── Topics
                     └── Assessment shells (quiz, assignment, project, etc.)
```

## Audience Path

Absolute Beginner → Beginner → Intermediate → Advanced → Professional → AI Engineer

## Commands

```bash
# Build package
corepack pnpm --filter @learnverse/python-curriculum build

# Export JSON + Markdown
corepack pnpm --filter @learnverse/python-curriculum export

# Seed database (from api)
corepack pnpm db:seed
```

## Outputs

| File | Description |
|------|-------------|
| `apps/api/prisma/data/curriculum/python-mastery.json` | Full curriculum JSON |
| `apps/api/prisma/data/curriculum/python-mastery.md` | Human-readable Markdown |

## Content Status

All lessons are **metadata only** — structure, objectives, prerequisites, and assessment shells. Lesson content is not generated yet.
