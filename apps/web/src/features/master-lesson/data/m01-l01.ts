/** Master Lesson 1 content — Introduction to Python (template source of truth) */

export const M01_L01_META = {
  lessonIdHint: '619786b5-2785-44e3-a253-74e86625c908',
  slug: 'introduction-what-is-python-and-why-learn-it',
  title: 'Introduction to Python',
  moduleTitle: 'Module 1 · Introduction',
  difficulty: 'Beginner',
  estimatedMinutes: 25,
  xpReward: 150,
  badgeName: 'Python Spark',
} as const;

export const IMAGE_PROMPTS = {
  heroRobot:
    'Friendly teal geometric Python robot teaching students, holographic print Hello window, Apple-quality illustration, no text',
  whyPython:
    'Nine glass icon cards for AI automation robotics web games security ML data apps on dark charcoal teal accents, no text',
  storyMaya:
    'Maya at clinic desk, spreadsheets transforming into glowing Python code particles, warm morning light, editorial',
  pythonLogo: 'Minimal geometric Python twin-snake emblem teal on charcoal, icon style, no text',
} as const;

export const ASSETS = {
  logo: '/lessons/m01-l01/m01-l01-python-logo.png',
  hero: '/lessons/m01-l01/python-m01-l01-hero.png',
  robot: '/lessons/m01-l01/m01-l01-robot-teacher.png',
  why: '/lessons/m01-l01/m01-l01-why-python.png',
  story: '/lessons/m01-l01/m01-l01-story-maya.png',
} as const;

export const FLOATING_SNIPPETS = [
  'print("Hello")',
  'name = "Maya"',
  'day = 1',
  'print(name)',
  '# first program',
  'score = 40 + 10',
];

export const WHY_PYTHON_CARDS = [
  { id: 'ai', title: 'AI', emoji: '🧠', blurb: 'Train models and build smart assistants.' },
  { id: 'auto', title: 'Automation', emoji: '⚙️', blurb: 'Turn boring checklists into scripts.' },
  { id: 'robot', title: 'Robotics', emoji: '🤖', blurb: 'Control devices with clear logic.' },
  { id: 'web', title: 'Web Development', emoji: '🌐', blurb: 'Power APIs and modern backends.' },
  { id: 'games', title: 'Games', emoji: '🎮', blurb: 'Prototype gameplay and tools fast.' },
  { id: 'cyber', title: 'Cyber Security', emoji: '🛡️', blurb: 'Script checks and analyze threats.' },
  { id: 'ml', title: 'Machine Learning', emoji: '📈', blurb: 'Find patterns in real data.' },
  { id: 'data', title: 'Data Science', emoji: '📊', blurb: 'Clean, chart, and explain numbers.' },
  { id: 'apps', title: 'Apps', emoji: '📱', blurb: 'Ship utilities people use daily.' },
] as const;

export const TIMELINE = [
  { year: '1989', title: 'Python is born', text: 'Guido wants a language that feels friendly.' },
  { year: '2000s', title: 'Web & scripting', text: 'Python becomes the glue of the internet era.' },
  { year: '2010s', title: 'Data wave', text: 'Notebooks and libraries make Python the data default.' },
  { year: '2020s', title: 'AI era', text: 'Python powers ML demos and production AI tooling.' },
  { year: 'Today', title: 'Your turn', text: 'Your first print() starts a real career path.' },
] as const;

export const VISUAL_FACTS = [
  { icon: '📖', title: 'Reads like English', text: 'print("Hello") means show Hello.' },
  { icon: '⚡', title: 'Fast to try', text: 'See results in seconds, not hours.' },
  { icon: '🌍', title: 'Used everywhere', text: 'From clinics to rockets to chatbots.' },
  { icon: '🧩', title: 'Huge toolkit', text: 'Libraries for almost every problem.' },
] as const;

export const JOURNEY_FLOW = `flowchart TD
  A[Start] --> B[Install Python]
  B --> C[Write First Code]
  C --> D[Learn Variables]
  D --> E[Learn Loops]
  E --> F[Build Projects]
  F --> G[Python Developer]`;

export const MIND_MAP = `mindmap
  root((Python))
    Syntax
      print
      comments
    Variables
      names
      values
    Functions
      reuse
      inputs
    OOP
      classes
      objects
    AI
      data
      models`;

export const PLAYGROUND_STARTER = `# Welcome to your first Python playground
# 1) Click Run
# 2) Change the name
# 3) Add one more print()

name = "Maya"
dream = "Python developer"

print("Hi, I am", name)
print("I am learning Python to become a", dream)
print("Let's go!")
`;

export const TRACE_CODE = `name = "Maya"
day = 1
message = "Learning Python"
print(name)
print(day)
print(message)`;

export type QuizKind = 'mcq' | 'tf' | 'output';

export interface MasterQuizItem {
  id: string;
  kind: QuizKind;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const QUIZ: MasterQuizItem[] = [
  // 10 MCQ
  {
    id: 'm1',
    kind: 'mcq',
    prompt: 'What is Python?',
    options: ['A programming language', 'A computer brand', 'Only a game engine', 'A spreadsheet'],
    correctIndex: 0,
    explanation: 'Python is a programming language used to write instructions for computers.',
  },
  {
    id: 'm2',
    kind: 'mcq',
    prompt: 'Why do beginners often start with Python?',
    options: ['It never shows errors', 'Readable beginner-friendly syntax', 'It is the only language', 'No computer needed'],
    correctIndex: 1,
    explanation: 'Python reads close to English and has a gentle learning curve.',
  },
  {
    id: 'm3',
    kind: 'mcq',
    prompt: 'What does print("Hello") do?',
    options: ['Deletes Hello', 'Shows Hello in output', 'Installs Python', 'Opens a website'],
    correctIndex: 1,
    explanation: 'print sends text to the console/output.',
  },
  {
    id: 'm4',
    kind: 'mcq',
    prompt: 'Which is a real-world use of Python?',
    options: ['Only microwave firmware', 'Data science and AI', 'Only fashion CAD', 'None'],
    correctIndex: 1,
    explanation: 'Python is widely used in data science, AI, web, and automation.',
  },
  {
    id: 'm5',
    kind: 'mcq',
    prompt: 'In the Maya story, what is programming like?',
    options: ['Guessing randomly', 'Teaching a checklist to a computer', 'Drawing only', 'Buying hardware'],
    correctIndex: 1,
    explanation: 'You write clear steps once; the computer repeats them.',
  },
  {
    id: 'm6',
    kind: 'mcq',
    prompt: 'Python runs your file…',
    options: ['Bottom to top', 'Top to bottom', 'Random order', 'Only comments'],
    correctIndex: 1,
    explanation: 'Statements execute from the top downward.',
  },
  {
    id: 'm7',
    kind: 'mcq',
    prompt: 'A variable is…',
    options: ['A name that stores a value', 'A broken keyboard key', 'Always an error', 'A type of loop only'],
    correctIndex: 0,
    explanation: 'Example: name = "Maya".',
  },
  {
    id: 'm8',
    kind: 'mcq',
    prompt: 'Which line is a comment in Python?',
    options: ['// hello', '# hello', '<!-- hello -->', '/* hello */'],
    correctIndex: 1,
    explanation: 'Python comments start with #.',
  },
  {
    id: 'm9',
    kind: 'mcq',
    prompt: 'When you see an error you should…',
    options: ['Quit forever', 'Ignore it', 'Read it, fix, run again', 'Delete Python'],
    correctIndex: 2,
    explanation: 'Errors are feedback that help you improve.',
  },
  {
    id: 'm10',
    kind: 'mcq',
    prompt: 'Which career path commonly uses Python?',
    options: ['Machine learning engineer', 'Only underwater welding', 'Only calligraphy', 'None of these'],
    correctIndex: 0,
    explanation: 'ML/AI roles heavily use Python.',
  },
  // 5 True/False
  {
    id: 't1',
    kind: 'tf',
    prompt: 'True or False: Python is case-sensitive (Print is not the same as print).',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation: 'Python treats Print and print as different names.',
  },
  {
    id: 't2',
    kind: 'tf',
    prompt: 'True or False: You need 10 years of experience before writing print().',
    options: ['True', 'False'],
    correctIndex: 1,
    explanation: 'Beginners can run print on day one.',
  },
  {
    id: 't3',
    kind: 'tf',
    prompt: 'True or False: Text in print must usually be inside quotes.',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation: 'Strings use quotes: print("Hello").',
  },
  {
    id: 't4',
    kind: 'tf',
    prompt: 'True or False: Python is only useful for websites.',
    options: ['True', 'False'],
    correctIndex: 1,
    explanation: 'Python is used across AI, data, automation, security, and more.',
  },
  {
    id: 't5',
    kind: 'tf',
    prompt: 'True or False: Errors mean you should stop learning.',
    options: ['True', 'False'],
    correctIndex: 1,
    explanation: 'Errors teach you. Fix and continue.',
  },
  // 5 Output prediction
  {
    id: 'o1',
    kind: 'output',
    prompt: 'What is the output of: print(2 + 2)',
    options: ['22', '4', '2 + 2', 'Error'],
    correctIndex: 1,
    explanation: 'Numbers add mathematically: 4.',
  },
  {
    id: 'o2',
    kind: 'output',
    prompt: 'What is the output of: print("2" + "2")',
    options: ['4', '22', '2 2', 'Error always'],
    correctIndex: 1,
    explanation: 'Strings concatenate: "22".',
  },
  {
    id: 'o3',
    kind: 'output',
    prompt: 'What prints?\nname = "Ada"\nprint(name)',
    options: ['name', 'Ada', '"Ada"', 'Error'],
    correctIndex: 1,
    explanation: 'The variable holds Ada, so Ada prints.',
  },
  {
    id: 'o4',
    kind: 'output',
    prompt: 'What prints?\nprint("Hi", "Maya")',
    options: ['HiMaya', 'Hi Maya', 'Hi, Maya', 'Error'],
    correctIndex: 1,
    explanation: 'print separates arguments with a space by default.',
  },
  {
    id: 'o5',
    kind: 'output',
    prompt: 'What happens?\npint("Hello")',
    options: ['Prints Hello', 'NameError / error', 'Prints pint', 'Installs Python'],
    correctIndex: 1,
    explanation: 'pint is not defined — a common typo for print.',
  },
];

export const CHALLENGE = {
  title: 'Coding Challenge: Introduce Yourself',
  brief: 'Create three variables (name, city, goal) and print a 3-line intro.',
  starter: `# Challenge
# Create name, city, goal — then print 3 friendly lines

name = "YourName"
city = "YourCity"
goal = "learn Python"

print("I am", name)
print("I live in", city)
print("My goal is to", goal)
`,
  xp: 40,
};

export const MINI_PROJECT = {
  title: 'Mini Project: Welcome Bot',
  brief:
    'Build a welcome bot that greets a learner, states today focus, and prints one motivational line using variables only.',
  starter: `# Mini Project — Welcome Bot
learner = "Maya"
focus = "Introduction to Python"
mood = "curious and brave"

print("Welcome,", learner)
print("Today we learn:", focus)
print("Stay", mood + "!")
`,
  xp: 50,
};

export const INTERVIEW = [
  {
    q: 'What is Python in one sentence?',
    a: 'A readable high-level language used for automation, data, web, and AI.',
  },
  {
    q: 'Why is Python popular for beginners?',
    a: 'Clear syntax, fast feedback, and a huge supportive ecosystem.',
  },
  {
    q: 'What does print do?',
    a: 'Displays output in the console so you can see results.',
  },
  {
    q: 'Name three Python use cases.',
    a: 'Examples: data analysis, machine learning, web APIs, scripting.',
  },
] as const;

export const CHEAT_SHEET = `| Topic | Remember |
|------|----------|
| Python | Readable programming language |
| First line | print("Hello") |
| Variable | name = "Maya" |
| Comment | # like this |
| Run order | Top to bottom |
| Errors | Read, fix, rerun |`;

export const FLASHCARDS = [
  { front: 'What is Python?', back: 'A popular, readable programming language.' },
  { front: 'print("Hi")', back: 'Shows Hi in the output/console.' },
  { front: 'Variable', back: 'A name that stores a value.' },
  { front: 'Why Python?', back: 'Beginner-friendly and powerful for AI, data, web, automation.' },
  { front: 'Error mindset', back: 'Errors are teachers — fix and rerun.' },
] as const;

export const REVISION = `Introduction to Python — 1-page revision
• Python = friendly language for clear computer instructions
• Story: Maya turns clinic busywork into automation someday
• Skills today: print, variables, run loop, read errors
• Paths: AI, data, web, automation, security, apps
• Next: unlock Lesson 2 after quiz + challenge + mini project`;

export const STORY_BEATS = [
  {
    title: 'The Monday mess',
    text: 'Maya copies names from three spreadsheets every Monday. Forty-five minutes. Typos happen.',
  },
  {
    title: 'A better idea',
    text: 'A friend says: teach the computer your checklist once. That is programming.',
  },
  {
    title: 'Why Python?',
    text: 'It reads almost like English. Beginners thrive. Pros still use it for AI and apps.',
  },
  {
    title: 'Your Day 1',
    text: 'You will not finish the clinic report today. You will plant the seed: your first running program.',
  },
] as const;
