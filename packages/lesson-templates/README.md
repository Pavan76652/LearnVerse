# Lesson Templates

Reusable, production-ready lesson templates for Learnverse.

## Python Standard Template (`python-standard`)

Every lesson automatically includes **24 scaffolded blocks** (23 sections + resources downloads):

| # | Section | Block Key | Content Type |
|---|---------|-----------|--------------|
| 1 | Introduction | Introduction | paragraph |
| 2 | Learning Objectives | LearningObjectives | learning_objectives |
| 3 | Story | RealWorldStory | paragraph |
| 4 | Real-World Example | RealWorldExample | callout |
| 5 | Animation | AnimatedExplanation | animation |
| 6 | Flowchart | VisualFlowchart | flowchart |
| 7 | Mind Map | MindMap | mind_map |
| 8 | Syntax | SyntaxExplanation | code_block |
| 9 | Code Example | CodeExecution | code_block |
| 10 | Interactive Playground | InteractiveExamples | code_playground |
| 11 | Code Visualizer | CodeVisualizer | interactive_diagram |
| 12 | Quiz | Quiz | quiz |
| 13 | Assignment | Assignment | assignment |
| 14 | Mini Project | MiniProject | mini_project |
| 15 | Interview Questions | InterviewQuestions | interview_questions |
| 16 | Flashcards | Flashcards | flashcards |
| 17 | Cheat Sheet | CheatSheet | cheat_sheet |
| 18 | Revision Notes | RevisionNotes | paragraph |
| 19 | Summary | Summary | summary |
| 20 | AI Tutor | AiTutor | ai_tutor |
| 21 | Discussion | Discussion | callout |
| 22 | Resources | Resources | download_resources + external_links |
| 23 | Next Lesson | NextLesson | paragraph |

All blocks are created as **draft** with Python-specific placeholders. Content authoring comes next.

## API

```
GET  /api/v1/lesson-templates
GET  /api/v1/lesson-templates/python-standard
POST /api/v1/lesson-templates/python-standard/lessons/:lessonId/apply
POST /api/v1/lesson-templates/python-standard/courses/:courseSlug/apply
GET  /api/v1/lesson-templates/python-standard/lessons/:lessonId/status
```

## Usage

```bash
corepack pnpm --filter @learnverse/lesson-templates build
corepack pnpm db:seed   # applies templates to python-complete course
```

Admin: **Lesson Builder** → **Apply Python Template**  
Admin: **Course Editor** → **Curriculum** tab → **Apply Python Templates to All Lessons**
