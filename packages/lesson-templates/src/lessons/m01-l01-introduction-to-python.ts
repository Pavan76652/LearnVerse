/**
 * Premium Module 1 / Lesson 1 only — Introduction to Python
 * Absolute beginners · 20-30 minutes
 * ASCII-safe for WIN1252 databases
 */
import type { LessonTemplateBlockSpec } from '../types.js';
import { newContentId as id } from '../python-content-generator.js';

const HERO_IMAGE = '/lessons/python-m01-l01-hero.png';

const SYNTAX = `# Your first Python program
# Python reads each line from top to bottom

print("Hello, world!")
print("Welcome to Python")

# Numbers and text (strings)
age = 18
name = "Alex"
print(name)
print(age)

# A tiny calculation
score = 40 + 10
print("Your score is", score)`;

const LIVE_EXAMPLE = `# Maya's first automation idea
# She prints a friendly daily standup message

learner = "Maya"
day = 1
goal = "learn Python"

print("Good morning,", learner)
print("Day", day, "-", goal)
print("You can do this!")

# Change the values above and run again`;

const PLAYGROUND = `# PLAYGROUND - Introduction to Python
# 1) Click Run
# 2) Change the name and dream job
# 3) Run again

name = "Maya"
dream_job = "software engineer"

print("Hi, I am", name)
print("I am learning Python to become a", dream_job)
print("Python helps me automate, analyze, and build apps.")

# Challenge: add one more print() about why YOU want to learn Python
`;

const VISUALIZER = `name = "Maya"
day = 1
message = "Learning Python"
print(name)
print(day)
print(message)`;

export function buildM01L01IntroductionToPythonBlocks(ctx: {
  lessonSlug: string;
  nextLessonTitle?: string | null;
}): LessonTemplateBlockSpec[] {
  const next = ctx.nextLessonTitle ?? 'Python History and Philosophy';

  return [
    {
      blockKey: 'Introduction',
      type: 'paragraph',
      title: 'Hero Banner',
      payload: {
        markdown: `# Introduction to Python

**Absolute Beginners** | **20-30 min** | Module 1 - Introduction

> Python is the friendly language that turns curiosity into working programs - from your first print() to AI systems used by the world's top companies.

Welcome. This is Lesson 1 of your Python journey. No prior coding experience required. By the end, you will know what Python is, why people love it, and you will run your first real program.`,
      },
    },
    {
      blockKey: 'Resources',
      type: 'image',
      title: 'AI Illustration',
      payload: {
        url: HERO_IMAGE,
        alt: 'Laptop on a desk showing Python code with a friendly geometric Python mascot and icons for apps, data, and automation',
        caption: 'Python opens doors to apps, data, automation, and AI - starting with one simple idea: write instructions the computer can follow.',
        width: 1600,
        height: 900,
      },
    },
    {
      blockKey: 'LearningObjectives',
      type: 'learning_objectives',
      title: 'Learning Objectives',
      payload: {
        title: 'What you will achieve',
        objectives: [
          'Explain what Python is in plain English (no jargon wall)',
          'List 4 real places Python is used today (web, data, automation, AI)',
          'Describe why beginners start with Python',
          'Run a first program using print() and simple variables',
          'Recognize the learning path ahead in this course',
        ],
      },
    },
    {
      blockKey: 'Prerequisites',
      type: 'prerequisites',
      title: 'Prerequisites',
      payload: {
        title: 'Before you start',
        items: [
          'Curiosity and 20-30 focused minutes',
          'A computer (Windows, macOS, or Linux)',
          'No prior programming knowledge needed',
          'Optional: Python installed (we cover setup in Module 2)',
        ],
      },
    },
    {
      blockKey: 'RealWorldStory',
      type: 'paragraph',
      title: 'Story-Based Learning',
      payload: {
        markdown: `## Maya's Monday Morning

Maya works at a small clinic. Every Monday she copies appointment names from three spreadsheets into one report. It takes **45 minutes**. She is careful - but still makes typos.

One afternoon a friend says: *"You can teach a computer to do that checklist for you."*

That is the heart of programming: **write clear instructions once; let the computer repeat them perfectly**.

Maya chooses **Python** because:
- It reads almost like English: \`print("Hello")\`
- Millions of beginners start here
- The same language powers YouTube tooling, Instagram backends, NASA scripts, and modern AI demos

In this lesson you are Maya on Day 1. You will not build the full report yet. You will learn the *idea* of Python and write your first lines - the seed of every automation, app, and AI system that follows.`,
      },
    },
    {
      blockKey: 'AnimatedExplanation',
      type: 'animation',
      title: 'Animated Explanation',
      payload: {
        markdown: `### How a Python program runs (mental movie)

1. **You write** instructions in a \`.py\` file or playground
2. **Python reads** the file top to bottom
3. **Each line** is an action: show text, store a value, calculate
4. **The computer obeys** exactly what you wrote (not what you meant!)
5. **You see output** in the console - proof it worked

Think of Python as a very literal assistant. If you say \`print("Hello")\`, it prints Hello. If you mistype \`pint("Hello")\`, it stops and tells you something is wrong - that message is your friend, not a failure.

*(Follow the flowchart and step visualizer below for the same story in motion.)*`,
        assetUrl: null,
        autoplay: false,
      },
    },
    {
      blockKey: 'VisualFlowchart',
      type: 'flowchart',
      title: 'Professional Flowchart',
      payload: {
        title: 'From idea to first Python program',
        mermaid: `flowchart TD
  A[Have a real problem] --> B[Break it into steps]
  B --> C[Write steps in Python]
  C --> D[Run the program]
  D --> E{Did it work?}
  E -->|Yes| F[Read the output]
  F --> G[Improve or add next step]
  G --> C
  E -->|No| H[Read the error message]
  H --> I[Fix the line]
  I --> D`,
      },
    },
    {
      blockKey: 'ConceptDiagram',
      type: 'flowchart',
      title: 'Concept Diagram',
      payload: {
        title: 'What Python is made of (big picture)',
        mermaid: `flowchart LR
  subgraph You
    I[Ideas and goals]
  end
  subgraph Python
    C[Code - instructions]
    V[Variables - named values]
    F[Functions - reusable actions]
  end
  subgraph Computer
    R[Runs your code]
    O[Output / results]
  end
  I --> C
  C --> V
  C --> F
  C --> R
  R --> O`,
      },
    },
    {
      blockKey: 'MindMap',
      type: 'timeline',
      title: 'Visual Timeline',
      payload: {
        title: 'A short history of Python (why it feels modern)',
        events: [
          {
            id: id(),
            date: '1989',
            title: 'Guido starts Python',
            description: 'Created to be readable and productive - fun to use.',
          },
          {
            id: id(),
            date: '2000s',
            title: 'Web and scripting boom',
            description: 'Python spreads for websites, glue code, and automation.',
          },
          {
            id: id(),
            date: '2010s',
            title: 'Data science wave',
            description: 'NumPy, Pandas, and notebooks make Python the data language.',
          },
          {
            id: id(),
            date: '2020s',
            title: 'AI era',
            description: 'Python is the default language for ML and generative AI demos.',
          },
          {
            id: id(),
            date: 'Today',
            title: 'Your turn',
            description: 'Same language. Your first print() starts the path.',
          },
        ],
      },
    },
    {
      blockKey: 'MemoryTrick',
      type: 'tip',
      title: 'Memory Trick',
      payload: {
        title: 'Remember PYTHON',
        markdown: `**P**ractical - used in real jobs  
**Y**our readable English-like syntax  
**T**op choice for beginners  
**H**uge community and libraries  
**O**pens doors to web, data, AI  
**N**ever fear errors - they teach you`,
      },
    },
    {
      blockKey: 'SyntaxExplanation',
      type: 'code_block',
      title: 'Syntax Explanation',
      payload: {
        language: 'python',
        code: SYNTAX,
        filename: 'intro_syntax.py',
        showLineNumbers: true,
      },
    },
    {
      blockKey: 'CodeExecution',
      type: 'code_block',
      title: 'Step-by-Step Code Execution',
      payload: {
        language: 'python',
        code: `# Step-by-step: what Python does
learner = "Maya"      # 1) Create a label called learner, store text Maya
day = 1               # 2) Store the number 1 in day
print(learner)        # 3) Show Maya on the screen
print("Day", day)     # 4) Show Day 1

# Try predicting the output BEFORE you run it in the playground.`,
        filename: 'intro_steps.py',
        showLineNumbers: true,
      },
    },
    {
      blockKey: 'CodeVisualizer',
      type: 'interactive_diagram',
      title: 'Memory Visualization',
      payload: {
        kind: 'python-code-trace',
        title: 'Watch memory while Python runs',
        description:
          'Step through the program. See name, day, and message appear in memory, then print to the console.',
        source: VISUALIZER,
        data: { language: 'python', source: VISUALIZER, steps: [] },
      },
    },
    {
      blockKey: 'InteractiveExamples',
      type: 'code_playground',
      title: 'Interactive Playground',
      payload: {
        language: 'python',
        mode: 'script',
        starterCode: PLAYGROUND,
        solutionCode: null,
        instructions:
          'Use **Run**, **Reset**, **Explain**, **Debug**, and **Optimize**. Change the name and dream job, then add your own print() line.',
        readOnly: false,
      },
    },
    {
      blockKey: 'PracticeProblems',
      type: 'callout',
      title: 'Practice Exercises',
      payload: {
        variant: 'info',
        title: 'Practice (do these in the playground)',
        markdown: `1. **Warm-up:** Change \`name\` to your name and run.
2. **Output prediction:** Without running, what does \`print("2" + "2")\` vs \`print(2 + 2)\` show? Then verify.
3. **Three prints:** Print your city, a hobby, and one goal for this course.
4. **Debug drill:** Break a line on purpose (\`pint("hi")\`), read the error, fix it.
5. **Stretch:** Store \`hours = 25\` and print: \`I will practice Python for 25 minutes today.\``,
      },
    },
    {
      blockKey: 'Quiz',
      type: 'quiz',
      title: 'Mini Quiz',
      payload: {
        title: 'Introduction to Python - Mini Quiz',
        passingScore: 70,
        questions: [
          {
            id: id(),
            prompt: 'What is Python primarily?',
            explanation: 'Python is a programming language - a way to write instructions for computers.',
            options: [
              { id: id(), text: 'A programming language', isCorrect: true },
              { id: id(), text: 'A type of computer hardware', isCorrect: false },
              { id: id(), text: 'Only a website builder', isCorrect: false },
              { id: id(), text: 'A spreadsheet app', isCorrect: false },
            ],
          },
          {
            id: id(),
            prompt: 'Why do many beginners start with Python?',
            explanation: 'Readable syntax and a gentle learning curve help beginners succeed.',
            options: [
              { id: id(), text: 'It is the only language that exists', isCorrect: false },
              { id: id(), text: 'It is readable and beginner-friendly', isCorrect: true },
              { id: id(), text: 'It cannot make mistakes', isCorrect: false },
              { id: id(), text: 'It requires no computer', isCorrect: false },
            ],
          },
          {
            id: id(),
            prompt: 'What does print("Hello") do?',
            explanation: 'print sends text to the console/output so you can see it.',
            options: [
              { id: id(), text: 'Deletes the file Hello', isCorrect: false },
              { id: id(), text: 'Shows Hello in the output', isCorrect: true },
              { id: id(), text: 'Installs Python', isCorrect: false },
              { id: id(), text: 'Creates a website', isCorrect: false },
            ],
          },
          {
            id: id(),
            prompt: 'Which field commonly uses Python today?',
            explanation: 'Python is widely used in AI/ML, data, web, and automation.',
            options: [
              { id: id(), text: 'Only fashion design CAD', isCorrect: false },
              { id: id(), text: 'Data science and AI (among others)', isCorrect: true },
              { id: id(), text: 'Only microwave firmware', isCorrect: false },
              { id: id(), text: 'None - Python is obsolete', isCorrect: false },
            ],
          },
          {
            id: id(),
            prompt: 'When Python shows an error, you should...',
            explanation: 'Errors are feedback. Read them, fix the line, run again.',
            options: [
              { id: id(), text: 'Quit coding forever', isCorrect: false },
              { id: id(), text: 'Ignore it and refresh the page', isCorrect: false },
              { id: id(), text: 'Read it, fix the issue, run again', isCorrect: true },
              { id: id(), text: 'Delete Python', isCorrect: false },
            ],
          },
        ],
      },
    },
    {
      blockKey: 'Assignment',
      type: 'assignment',
      title: 'Assignment',
      payload: {
        title: 'Assignment: Your Python Why',
        instructions: `## Assignment (15-20 minutes)

Write a short Python script (6-10 lines) that introduces you.

**Must include:**
1. Your name in a variable
2. One goal for learning Python
3. At least 3 print() lines
4. One number variable (for example practice minutes)

**Deliverable:** Paste your code into Notes for this lesson and add 3 sentences: Why Python? What excited you? What confused you?

**Rubric:** Clarity 40 | Correct runs 40 | Reflection 20`,
        maxScore: 100,
        dueInDays: null,
      },
    },
    {
      blockKey: 'MiniProject',
      type: 'mini_project',
      title: 'Mini Project',
      payload: {
        title: 'Mini Project: Personal Welcome Bot',
        brief: `Build a tiny "welcome bot" script that greets a learner by name, states today's focus, and prints a motivational line.

**Nice extras:** ask for nothing yet (input comes in a later module) - keep it print-based and friendly.

**Done when:** You can run it twice with different names by editing variables only.`,
        rubric: 'Works when run | Clear variable names | Friendly message',
        maxScore: 100,
      },
    },
    {
      blockKey: 'InterviewQuestions',
      type: 'interview_questions',
      title: 'Interview Questions',
      payload: {
        title: 'Interview warm-up (beginner)',
        questions: [
          {
            id: id(),
            question: 'What is Python?',
            answer:
              'A high-level programming language known for readable syntax. Used for web, automation, data science, and AI.',
            difficulty: 'easy',
          },
          {
            id: id(),
            question: 'Why is Python popular for beginners?',
            answer:
              'Clean syntax close to English, huge community, and immediate results with few lines of code.',
            difficulty: 'easy',
          },
          {
            id: id(),
            question: 'Name three real-world uses of Python.',
            answer: 'Examples: web backends, data analysis, machine learning, scripting/automation, testing.',
            difficulty: 'medium',
          },
          {
            id: id(),
            question: 'What happens when you run a Python file?',
            answer:
              'The Python interpreter reads the code top to bottom and executes each statement, producing output or errors.',
            difficulty: 'medium',
          },
        ],
      },
    },
    {
      blockKey: 'CheatSheet',
      type: 'cheat_sheet',
      title: 'Cheat Sheet',
      payload: {
        title: 'Introduction to Python - Printable Cheat Sheet',
        markdown: `## Introduction to Python - Cheat Sheet

| Topic | Remember |
|------|----------|
| What is Python? | A readable programming language |
| First program | \`print("Hello")\` |
| Variable | \`name = "Maya"\` |
| Number | \`day = 1\` |
| Comments | Lines starting with \`#\` |
| Run order | Top to bottom |
| Errors | Read the message, fix, rerun |
| Why Python? | Beginner-friendly + powerful career paths |

### Tiny starter

\`\`\`python
name = "YourName"
print("Hello,", name)
\`\`\`

**Print tip:** Dark mode -> Browser Print -> Save as PDF.`,
      },
    },
    {
      blockKey: 'Flashcards',
      type: 'flashcards',
      title: 'Flashcards',
      payload: {
        title: 'Lesson 1 Flashcards',
        cards: [
          { id: id(), front: 'What is Python?', back: 'A popular, readable programming language.' },
          { id: id(), front: 'What does print() do?', back: 'Shows output in the console.' },
          { id: id(), front: 'What is a variable?', back: 'A name that stores a value, like name = "Maya".' },
          { id: id(), front: 'Why learn Python first?', back: 'Gentle syntax and used in data, web, automation, and AI.' },
          { id: id(), front: 'What should you do when you see an error?', back: 'Read it, fix the line, run again.' },
          { id: id(), front: 'Maya story lesson?', back: 'Programming = teach the computer a checklist once.' },
        ],
      },
    },
    {
      blockKey: 'RevisionNotes',
      type: 'paragraph',
      title: 'Revision Notes',
      payload: {
        markdown: `## Revision Notes - Introduction to Python

- **Python** = language for giving computers clear instructions
- **Why it wins for beginners:** readable, fast to try, huge ecosystem
- **Core starter skills:** \`print\`, variables, running code, reading errors
- **Story anchor:** Maya automates a boring Monday report someday - today you plant the seed
- **Practice loop:** write -> run -> read output/error -> improve
- **Spaced rep:** review flashcards tomorrow and in 3 days`,
      },
    },
    {
      blockKey: 'Discussion',
      type: 'callout',
      title: 'Common Mistakes & Debugging',
      payload: {
        variant: 'warning',
        title: 'Common mistakes and debugging tips',
        markdown: `### Common mistakes
1. Typing \`Print\` instead of \`print\` (Python is case-sensitive)
2. Forgetting quotes around text: \`print(Hello)\` fails; use \`print("Hello")\`
3. Mismatched quotes: \`"Hello'\`
4. Expecting the computer to guess what you meant
5. Fear of red error text

### Debugging tips
1. Read the **last line** of the error first
2. Check the **line number** it points to
3. Compare your code to a tiny working example
4. Change **one thing**, then run again
5. Ask the **AI Tutor**: paste the exact error + your code`,
      },
    },
    {
      blockKey: 'RealWorldExample',
      type: 'callout',
      title: 'Real-World Uses',
      payload: {
        variant: 'success',
        title: 'Where Python shows up in the real world',
        markdown: `- **Web apps** - backends and APIs  
- **Data analysis** - reports, dashboards, research  
- **Automation** - rename files, send emails, scrape tables (ethically)  
- **AI / Machine Learning** - training demos and tools  
- **Testing & DevOps** - scripts that keep products healthy  
- **Education & science** - labs, simulations, teaching platforms (like this one)`,
      },
    },
    {
      blockKey: 'Summary',
      type: 'summary',
      title: 'Summary',
      payload: {
        title: 'You made it through Lesson 1',
        markdown: `## Summary

You learned what Python is, why beginners love it, and how a program runs. You practiced \`print\` and variables, used a flowchart and memory visualizer, and started Maya's story - turning busywork into automation someday.

**Mindset to keep:** errors are teachers. Curiosity beats perfection.`,
      },
    },
    {
      blockKey: 'AiTutor',
      type: 'ai_tutor',
      title: 'AI Tutor',
      payload: {
        title: 'Ask your AI Tutor',
        prompt: 'Help me understand Introduction to Python as an absolute beginner.',
        context:
          'Lesson: Introduction to Python. Module 1. Absolute beginner. Story: Maya at a clinic learning to automate reports. Focus on print, variables, why Python, reading errors.',
        suggestedPrompts: [
          'Explain Python like I am 12 years old',
          'Why is print useful?',
          'Quiz me with 3 easy questions',
          'Help me fix my playground code',
        ],
      },
    },
    {
      blockKey: 'NextLesson',
      type: 'paragraph',
      title: 'Next Lesson Preview',
      payload: {
        markdown: `## Next lesson preview

**Up next:** ${next}

You will travel through Python's history and philosophy - why the language feels calm, consistent, and community-driven - so your foundations are not only practical, but meaningful.

When you are ready, open the next lesson from the course sidebar.`,
      },
    },
    {
      blockKey: 'Resources',
      type: 'external_links',
      title: 'Illustration Prompts & Links',
      payload: {
        title: 'AI image prompts (for designers) + reading',
        links: [
          {
            id: id(),
            label: 'Hero prompt - desk laptop Python journey',
            url: 'https://docs.python.org/3/tutorial/index.html',
            description:
              'Prompt: Soft teal educational illustration, laptop showing simple Python code, geometric friendly snake mascot, icons for data web AI, dark charcoal desk, Apple-quality lighting, no text overlay',
          },
          {
            id: id(),
            label: 'Story prompt - Maya clinic automation',
            url: 'https://www.python.org/about/',
            description:
              'Prompt: Warm editorial scene of a young professional at a clinic desk with spreadsheets transforming into clean code blocks, hopeful morning light, no logos',
          },
          {
            id: id(),
            label: 'Official Python tutorial',
            url: 'https://docs.python.org/3/tutorial/index.html',
            description: 'Optional official reading after this lesson',
          },
        ],
      },
    },
  ];
}

export const M01_L01_SLUG = 'introduction-what-is-python-and-why-learn-it';
