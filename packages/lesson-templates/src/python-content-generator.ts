/**
 * Topic-aware Python lesson content - fills every scaffold section with
 * real teaching material derived from lesson/module titles.
 * Does not change course architecture; only enriches template payloads.
 */

export type TopicKind =
  | 'intro'
  | 'install'
  | 'editor'
  | 'variables'
  | 'types'
  | 'operators'
  | 'io'
  | 'conditionals'
  | 'loops'
  | 'functions'
  | 'lambda'
  | 'strings'
  | 'lists'
  | 'tuples'
  | 'sets'
  | 'dicts'
  | 'files'
  | 'exceptions'
  | 'oop'
  | 'modules'
  | 'packages'
  | 'venv'
  | 'decorators'
  | 'generators'
  | 'iterators'
  | 'context'
  | 'regex'
  | 'threading'
  | 'multiprocessing'
  | 'async'
  | 'networking'
  | 'apis'
  | 'testing'
  | 'logging'
  | 'practices'
  | 'projects'
  | 'collections'
  | 'generic';

export interface LessonContentBundle {
  kind: TopicKind;
  estimatedMinutes: number;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Professional' | 'Python for AI';
  heroTagline: string;
  objectives: string[];
  prerequisites: string[];
  story: string;
  realWorld: string;
  animationMarkdown: string;
  flowchartMermaid: string;
  mindMapMermaid: string;
  conceptDiagramMermaid: string;
  memoryTrick: string;
  syntaxCode: string;
  exampleCode: string;
  playgroundCode: string;
  playgroundInstructions: string;
  visualizerCode: string;
  quiz: Array<{ prompt: string; explanation: string; options: Array<{ text: string; correct: boolean }> }>;
  practiceProblems: string;
  assignment: string;
  miniProject: string;
  interview: Array<{ question: string; answer: string; difficulty: 'easy' | 'medium' | 'hard' }>;
  flashcards: Array<{ front: string; back: string }>;
  cheatSheet: string;
  revisionNotes: string;
  summary: string;
  commonMistakes: string;
  debuggingTips: string;
}

function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

export function classifyTopic(lessonTitle: string, moduleTitle?: string): TopicKind {
  const t = slugify(`${moduleTitle ?? ''} ${lessonTitle}`);
  const rules: Array<[TopicKind, RegExp]> = [
    ['intro', /\b(introduction|why learn|history|philosophy|use cases|curriculum|career|community|pep)\b/],
    ['install', /\b(install|installation|windows|macos|linux|verif|system requirement|terminal)\b/],
    ['editor', /\b(vs code|ide|editor|configuring)\b/],
    ['variables', /\b(variable|assignment|naming|memory)\b/],
    ['types', /\b(data type|type hint|isinstance|mutable|immutable|none|bool|int|float)\b/],
    ['operators', /\b(operator|arithmetic|comparison|logical|bitwise|precedence)\b/],
    ['io', /\b(input|output|print|f-string|format)\b/],
    ['conditionals', /\b(if |elif|else|conditional|ternary|match case|branch)\b/],
    ['loops', /\b(loop|for |while|break|continue|range|iteration|nested)\b/],
    ['functions', /\b(function|def |parameter|argument|return|scope|recursion)\b/],
    ['lambda', /\b(lambda|map\(|filter\(|reduce)\b/],
    ['strings', /\b(string|str |slicing|split|join|regex.*(string)?)\b/],
    ['lists', /\b(list|append|extend|comprehension)\b/],
    ['tuples', /\b(tuple|namedtuple)\b/],
    ['sets', /\b(set |frozenset|union|intersection)\b/],
    ['dicts', /\b(dict|dictionary|key.?value|hash map)\b/],
    ['files', /\b(file|open\(|read|write|pathlib|csv|json file)\b/],
    ['exceptions', /\b(exception|try|except|finally|raise|error handling)\b/],
    ['oop', /\b(oop|class|object|inherit|polymorph|encapsul|dunder|magic method|property)\b/],
    ['modules', /\b(module|import|from .+ import|__name__|sys\.path)\b/],
    ['packages', /\b(package|__init__|pip |pypi|namespace)\b/],
    ['venv', /\b(virtual env|venv|poetry|conda|dependency)\b/],
    ['decorators', /\b(decorator|@wraps|functools)\b/],
    ['generators', /\b(generator|yield|send\()\b/],
    ['iterators', /\b(iterator|__iter__|__next__|iterable)\b/],
    ['context', /\b(context manager|with |__enter__|__exit__)\b/],
    ['regex', /\b(regex|regular expression|re\.|pattern)\b/],
    ['threading', /\b(thread|threading|gil|lock|race)\b/],
    ['multiprocessing', /\b(multiprocess|process pool|shared memory)\b/],
    ['async', /\b(async|await|asyncio|coroutine|event loop)\b/],
    ['networking', /\b(socket|tcp|udp|http client|network)\b/],
    ['apis', /\b(api|rest|fastapi|flask|request|endpoint|json)\b/],
    ['testing', /\b(test|pytest|unittest|mock|assert|tdd)\b/],
    ['logging', /\b(log|logging|handler|formatter)\b/],
    ['practices', /\b(best practice|pep 8|clean code|style|lint|type hint)\b/],
    ['projects', /\b(project|architecture|capstone|refactor|design pattern)\b/],
    ['collections', /\b(collection|deque|counter|defaultdict|namedtuple)\b/],
  ];
  for (const [kind, re] of rules) {
    if (re.test(t)) return kind;
  }
  return 'generic';
}

function levelFor(kind: TopicKind): LessonContentBundle['level'] {
  if (['intro', 'install', 'editor', 'variables', 'types', 'operators', 'io', 'conditionals', 'loops'].includes(kind)) {
    return 'Beginner';
  }
  if (['functions', 'lambda', 'strings', 'lists', 'tuples', 'sets', 'dicts', 'files', 'exceptions', 'collections'].includes(kind)) {
    return 'Intermediate';
  }
  if (['oop', 'modules', 'packages', 'venv', 'decorators', 'generators', 'iterators', 'context', 'regex'].includes(kind)) {
    return 'Advanced';
  }
  if (['threading', 'multiprocessing', 'async', 'networking', 'apis', 'testing', 'logging', 'practices'].includes(kind)) {
    return 'Professional';
  }
  if (kind === 'projects') return 'Python for AI';
  return 'Beginner';
}

function minutesFor(kind: TopicKind): number {
  if (['oop', 'async', 'apis', 'projects'].includes(kind)) return 45;
  if (['loops', 'functions', 'decorators', 'generators'].includes(kind)) return 35;
  return 28;
}

function id(): string {
  const c = globalThis.crypto;
  if (c?.randomUUID) return c.randomUUID();
  return `id-${Math.random().toString(36).slice(2, 11)}`;
}

export { id as newContentId };

const PROFILES: Partial<Record<TopicKind, Partial<LessonContentBundle>>> = {
  variables: {
    heroTagline: 'Names that point to values - the foundation of every Python program.',
    syntaxCode: `# Creating and updating variables
name = "Ada"
age = 36
pi = 3.14159
is_ready = True

# Multiple assignment
x, y = 10, 20
a = b = 0

# Augmented assignment
count = 0
count += 1
print(name, age, count)`,
    exampleCode: `user = "learner"
streak_days = 7
xp = 1200

message = f"{user} has a {streak_days}-day streak and {xp} XP"
print(message)

# Variables are labels - rebinding is cheap
score = 10
score = score + 5
print("New score:", score)`,
    playgroundCode: `# Challenge: create variables for a student profile
# name (str), age (int), gpa (float), is_enrolled (bool)
# Then print a one-line summary with an f-string

name = "Alex"
age = 21
gpa = 3.8
is_enrolled = True

print(f"{name}, age {age}, GPA {gpa}, enrolled={is_enrolled}")`,
    visualizerCode: `x = 10
y = x
x = 20
print(x, y)`,
    flowchartMermaid: `flowchart TD
  A[Start] --> B[Choose a name]
  B --> C[Assign a value]
  C --> D{Need update?}
  D -->|Yes| E[Rebind or mutate]
  E --> D
  D -->|No| F[Use in expressions]
  F --> G[End]`,
    mindMapMermaid: `mindmap
  root((Variables))
    Names
      snake_case
      Constants UPPER
    Values
      int float str bool
      objects
    Operations
      Assignment =
      Augmented +=
      Unpacking`,
    memoryTrick: '**VAR** = **V**alue **A**ttached to a **R**eference - the name is a sticky label on a box, not the box itself.',
    quiz: [
      {
        prompt: 'After `a = 5; b = a; a = 7`, what is `b`?',
        explanation: 'Integers are immutable; `b` still references 5.',
        options: [
          { text: '5', correct: true },
          { text: '7', correct: false },
          { text: 'None', correct: false },
          { text: 'Error', correct: false },
        ],
      },
      {
        prompt: 'Which is a valid Python variable name?',
        explanation: 'Names cannot start with a digit.',
        options: [
          { text: '2nd_place', correct: false },
          { text: 'second_place', correct: true },
          { text: 'second-place', correct: false },
          { text: 'class', correct: false },
        ],
      },
    ],
  },
  loops: {
    heroTagline: 'Repeat with purpose - for, while, and the patterns that power automation.',
    syntaxCode: `# for loops
for i in range(3):
    print(i)

for item in ["a", "b", "c"]:
    print(item)

# while loops
n = 3
while n > 0:
    print(n)
    n -= 1

# control flow
for i in range(10):
    if i == 3:
        continue
    if i == 7:
        break
    print(i)`,
    exampleCode: `scores = [88, 92, 76, 95, 81]
total = 0
for score in scores:
    total += score
average = total / len(scores)
print(f"Average: {average:.1f}")

# enumerate for index + value
for idx, score in enumerate(scores, start=1):
    print(f"#{idx}: {score}")`,
    playgroundCode: `# Challenge: print a multiplication table for 1..5
# Hint: nested for loops

for i in range(1, 6):
    row = []
    for j in range(1, 6):
        row.append(str(i * j).rjust(3))
    print(" ".join(row))`,
    visualizerCode: `total = 0
for n in [1, 2, 3]:
    total = total + n
print(total)`,
    flowchartMermaid: `flowchart TD
  A[Start] --> B{More items?}
  B -->|Yes| C[Process item]
  C --> D{break?}
  D -->|Yes| F[Exit loop]
  D -->|No| E{continue?}
  E -->|Yes| B
  E -->|No| B
  B -->|No| F
  F --> G[End]`,
  },
  functions: {
    heroTagline: 'Package logic into reusable units - parameters, returns, and clean design.',
    syntaxCode: `def greet(name: str, excited: bool = False) -> str:
    msg = f"Hello, {name}"
    return msg + "!" if excited else msg

def add(*nums: int) -> int:
    return sum(nums)

def config(**opts):
    return opts

print(greet("World", excited=True))
print(add(1, 2, 3))
print(config(debug=True, retries=3))`,
    exampleCode: `def grade(score: float) -> str:
    if score >= 90:
        return "A"
    if score >= 80:
        return "B"
    if score >= 70:
        return "C"
    return "Needs practice"

for s in [95, 82, 67]:
    print(s, "->", grade(s))`,
    playgroundCode: `# Challenge: write is_palindrome(text) that ignores case and spaces

def is_palindrome(text: str) -> bool:
    cleaned = "".join(ch.lower() for ch in text if ch.isalnum())
    return cleaned == cleaned[::-1]

print(is_palindrome("Race car"))
print(is_palindrome("Python"))`,
    visualizerCode: `def double(n):
    return n * 2

result = double(5)
print(result)`,
  },
  lists: {
    heroTagline: 'Ordered, mutable sequences - the workhorse of Python data.',
    syntaxCode: `nums = [3, 1, 4, 1, 5]
nums.append(9)
nums.extend([2, 6])
nums.insert(0, 0)
last = nums.pop()
print(nums, last)
print(sorted(nums))
squares = [n * n for n in range(6)]
print(squares)`,
    exampleCode: `tasks = ["learn", "practice", "review"]
done = []
while tasks:
    current = tasks.pop(0)
    done.append(current)
    print("Doing:", current)
print("Completed:", done)`,
    playgroundCode: `# Challenge: remove duplicates while preserving order
items = ["py", "js", "py", "go", "js", "rs"]
unique = []
for item in items:
    if item not in unique:
        unique.append(item)
print(unique)`,
    visualizerCode: `nums = [1, 2, 3]
nums.append(4)
nums[0] = 99
print(nums)`,
  },
  dicts: {
    heroTagline: 'Key -> value maps for fast lookups, configs, and JSON-shaped data.',
    syntaxCode: `user = {"name": "Sam", "role": "student", "xp": 400}
user["xp"] += 50
print(user.get("email", "n/a"))
print(list(user.keys()))
print({k: v for k, v in user.items() if k != "role"})`,
    exampleCode: `inventory = {"apple": 3, "banana": 5}
inventory["apple"] = inventory.get("apple", 0) + 2
for fruit, qty in inventory.items():
    print(f"{fruit}: {qty}")`,
    playgroundCode: `# Challenge: count word frequencies
text = "python is fun and python is powerful"
counts = {}
for word in text.split():
    counts[word] = counts.get(word, 0) + 1
print(counts)`,
    visualizerCode: `d = {"a": 1}
d["b"] = 2
d["a"] = 9
print(d)`,
  },
  oop: {
    heroTagline: 'Model the world with classes, objects, and clean encapsulation.',
    syntaxCode: `class Student:
    def __init__(self, name: str, xp: int = 0):
        self.name = name
        self.xp = xp

    def earn(self, points: int) -> None:
        self.xp += points

    def __repr__(self) -> str:
        return f"Student({self.name!r}, xp={self.xp})"

s = Student("Asha")
s.earn(100)
print(s)`,
    exampleCode: `class BankAccount:
    def __init__(self, owner: str, balance: float = 0):
        self.owner = owner
        self._balance = balance

    def deposit(self, amount: float) -> None:
        if amount <= 0:
            raise ValueError("amount must be positive")
        self._balance += amount

    @property
    def balance(self) -> float:
        return self._balance

acct = BankAccount("Lee", 50)
acct.deposit(25)
print(acct.owner, acct.balance)`,
    playgroundCode: `# Challenge: implement a Rectangle with area and perimeter properties
class Rectangle:
    def __init__(self, width: float, height: float):
        self.width = width
        self.height = height

    @property
    def area(self) -> float:
        return self.width * self.height

    @property
    def perimeter(self) -> float:
        return 2 * (self.width + self.height)

r = Rectangle(4, 3)
print(r.area, r.perimeter)`,
    visualizerCode: `class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

p = Point(1, 2)
print(p.x, p.y)`,
  },
  conditionals: {
    heroTagline: 'Teach your program to decide - if, elif, else, and modern match.',
    syntaxCode: `score = 85
if score >= 90:
    grade = "A"
elif score >= 80:
    grade = "B"
else:
    grade = "C"
print(grade)

# Ternary
status = "pass" if score >= 60 else "retry"

# match / case (3.10+)
command = "start"
match command:
    case "start":
        print("Starting...")
    case "stop":
        print("Stopping...")
    case _:
        print("Unknown")`,
    exampleCode: `def access(role: str, is_verified: bool) -> str:
    if role == "admin":
        return "full"
    if role == "student" and is_verified:
        return "course"
    return "limited"

print(access("student", True))`,
    playgroundCode: `# Challenge: classify temperature
# < 0 freezing, 0-15 cold, 16-25 mild, else hot

def classify(temp_c: float) -> str:
    if temp_c < 0:
        return "freezing"
    if temp_c <= 15:
        return "cold"
    if temp_c <= 25:
        return "mild"
    return "hot"

for t in [-2, 10, 20, 33]:
    print(t, classify(t))`,
    visualizerCode: `n = 7
if n % 2 == 0:
    label = "even"
else:
    label = "odd"
print(label)`,
    flowchartMermaid: `flowchart TD
  A[Start] --> B{Condition?}
  B -->|True| C[Then branch]
  B -->|False| D{Elif?}
  D -->|True| E[Elif branch]
  D -->|False| F[Else branch]
  C --> G[Continue]
  E --> G
  F --> G`,
  },
  exceptions: {
    heroTagline: 'Fail safely - catch, raise, and design resilient Python apps.',
    syntaxCode: `try:
    value = int("42")
    print(value)
except ValueError as exc:
    print("Bad number:", exc)
else:
    print("Parsed OK")
finally:
    print("Always runs")

def divide(a: float, b: float) -> float:
    if b == 0:
        raise ZeroDivisionError("b cannot be 0")
    return a / b`,
    exampleCode: `def safe_divide(a: float, b: float) -> float | None:
    try:
        return a / b
    except ZeroDivisionError:
        print("Cannot divide by zero")
        return None

print(safe_divide(10, 2))
print(safe_divide(10, 0))`,
    playgroundCode: `# Challenge: parse ages from a list of strings; skip invalid ones
raw = ["21", "x", "34", "", "19"]
ages = []
for item in raw:
    try:
        ages.append(int(item))
    except ValueError:
        print("Skipping:", repr(item))
print(ages)`,
    visualizerCode: `try:
    x = int("hi")
except ValueError:
    x = -1
print(x)`,
  },
  async: {
    heroTagline: 'Concurrent I/O without threads - async/await and the event loop.',
    syntaxCode: `import asyncio

async def fetch(name: str, delay: float) -> str:
    await asyncio.sleep(delay)
    return f"{name} done"

async def main():
    results = await asyncio.gather(
        fetch("a", 0.1),
        fetch("b", 0.2),
    )
    print(results)

asyncio.run(main())`,
    exampleCode: `import asyncio

async def tick(n: int):
    for i in range(n):
        print("tick", i)
        await asyncio.sleep(0.05)

asyncio.run(tick(3))`,
    playgroundCode: `import asyncio

async def greet(name: str):
    await asyncio.sleep(0.05)
    return f"Hello, {name}"

async def main():
    print(await greet("Async Python"))

asyncio.run(main())`,
    visualizerCode: `import asyncio

async def work():
    return 42

print(asyncio.run(work()))`,
  },
};

function baseBundle(kind: TopicKind, title: string, module?: string): LessonContentBundle {
  const profile = PROFILES[kind] ?? {};
  const level = levelFor(kind);
  const topic = title;
  const mod = module ?? 'Python';

  return {
    kind,
    estimatedMinutes: minutesFor(kind),
    level,
    heroTagline: profile.heroTagline ?? `Master ${topic} with interactive practice, visuals, and real projects.`,
    objectives: profile.objectives ?? [
      `Explain what ${topic} is and why it matters in Python`,
      `Read and write correct syntax related to ${topic}`,
      `Debug common mistakes involving ${topic}`,
      `Apply ${topic} in a mini project and interview answer`,
    ],
    prerequisites: profile.prerequisites ?? [
      'Python installed and a working editor (VS Code recommended)',
      `Comfort with earlier topics in ${mod}`,
      'Willingness to experiment in the playground',
    ],
    story:
      profile.story ??
      `## Real-world story\n\nA junior engineer on a product team hits a wall shipping a feature. The missing skill? **${topic}**. After this lesson, you will recognize the pattern, write the code confidently, and explain it in a standup - the same way top Python teams do.`,
    realWorld:
      profile.realWorld ??
      `**${topic}** shows up in production every day: data pipelines, APIs, automation scripts, ML feature stores, and teaching tools like this one. Companies from startups to FAANG expect you to use it idiomatically.`,
    animationMarkdown:
      profile.animationMarkdown ??
      `### Animated walkthrough - ${topic}\n\n1. **Hook** - see the problem without ${topic}\n2. **Reveal** - introduce the core idea\n3. **Build** - compose a minimal working example\n4. **Stretch** - handle an edge case\n5. **Reflect** - connect to the next lesson\n\n*(Follow the flowchart and code visualizer below for the motion version of this story.)*`,
    flowchartMermaid:
      profile.flowchartMermaid ??
      `flowchart TD\n  A[Encounter problem] --> B[Apply ${topic}]\n  B --> C{Works?}\n  C -->|No| D[Debug & refine]\n  D --> B\n  C -->|Yes| E[Ship & review]`,
    mindMapMermaid:
      profile.mindMapMermaid ??
      `mindmap\n  root((${topic}))\n    Core Idea\n    Syntax\n    Patterns\n    Pitfalls\n    Practice`,
    conceptDiagramMermaid:
      profile.conceptDiagramMermaid ??
      `flowchart LR\n  Input[Input] --> Process[${topic}]\n  Process --> Output[Result]\n  Process --> Memory[Memory / State]`,
    memoryTrick:
      profile.memoryTrick ??
      `**Memory hook:** Associate **${topic}** with a vivid image - if you can draw it, you can recall it in an interview.`,
    syntaxCode:
      profile.syntaxCode ??
      `# ${topic} - syntax focus\nprint("Explore ${topic} here")\n# Replace this with lesson-specific patterns as you practice`,
    exampleCode:
      profile.exampleCode ??
      `# Live example: ${topic}\ndef demo():\n    print("Running demo for ${topic}")\n    return True\n\nassert demo() is True\nprint("OK")`,
    playgroundCode:
      profile.playgroundCode ??
      `# Interactive playground - ${topic}\n# 1) Run the starter\n# 2) Modify it\n# 3) Use Explain / Debug / Optimize\n\nprint("Your turn: experiment with ${topic}")`,
    playgroundInstructions:
      profile.playgroundInstructions ??
      `Use **Run**, **Reset**, **Explain**, **Debug**, and **Optimize**. Watch the console and memory visualizer. Try breaking the code on purpose, then fix it.`,
    visualizerCode:
      profile.visualizerCode ??
      `value = 1\nfor i in range(3):\n    value = value + i\nprint(value)`,
    quiz: profile.quiz ?? [
      {
        prompt: `What is the primary purpose of learning ${topic}?`,
        explanation: `${topic} helps you write clearer, more correct Python.`,
        options: [
          { text: `To use ${topic} effectively in real Python programs`, correct: true },
          { text: 'To memorize syntax without understanding', correct: false },
          { text: 'To avoid writing tests', correct: false },
          { text: 'To replace the entire standard library', correct: false },
        ],
      },
      {
        prompt: `Which habit best reinforces ${topic}?`,
        explanation: 'Active practice beats passive reading.',
        options: [
          { text: 'Only watching videos', correct: false },
          { text: 'Running and modifying playground examples', correct: true },
          { text: 'Skipping quizzes', correct: false },
          { text: 'Avoiding errors at all costs', correct: false },
        ],
      },
      {
        prompt: `True or false: understanding mistakes is part of mastering ${topic}.`,
        explanation: 'Debugging builds durable skill.',
        options: [
          { text: 'True', correct: true },
          { text: 'False', correct: false },
        ],
      },
    ],
    practiceProblems:
      profile.practiceProblems ??
      `## Coding exercises\n\n1. **Warm-up** - Predict the output of the syntax example before running it.\n2. **Build** - Extend the playground starter with one new behavior related to **${topic}**.\n3. **Debug** - Introduce a bug, then use the debugger / AI Explain to find it.\n4. **Output prediction** - Write two variants and explain which is idiomatic Python.`,
    assignment:
      profile.assignment ??
      `## Assignment: ${topic}\n\n**Goal:** Demonstrate solid understanding of ${topic}.\n\n1. Write a short script (20-40 lines) using the patterns from this lesson.\n2. Add comments explaining *why*, not only *what*.\n3. Include at least one intentional edge case and handle it cleanly.\n4. Submit via the assignment panel / notes with your reflection (3-5 sentences).\n\n**Rubric:** Correctness 40 | Clarity 30 | Edge cases 20 | Reflection 10`,
    miniProject:
      profile.miniProject ??
      `## Mini project: ${topic} in action\n\nBuild a tiny tool that a classmate could use in under a minute.\n\n**Ideas:** CLI helper, data transformer, quiz of 3 questions, or file organizer slice - all powered by **${topic}**.\n\n**Deliverables:** code + README in notes + 1 screenshot/GIF of it running.`,
    interview: profile.interview ?? [
      {
        question: `Explain ${topic} to a beginner in under two minutes.`,
        answer: `Start with a real problem, show the minimal syntax, then one pitfall.`,
        difficulty: 'easy',
      },
      {
        question: `What are common mistakes developers make with ${topic}?`,
        answer: `Confusing related concepts, ignoring edge cases, and copying patterns without understanding trade-offs.`,
        difficulty: 'medium',
      },
      {
        question: `How would you test code that relies on ${topic}?`,
        answer: `Unit tests for happy path + edge cases; property or integration tests when I/O is involved.`,
        difficulty: 'hard',
      },
    ],
    flashcards: profile.flashcards ?? [
      { front: `What is ${topic}?`, back: `A core Python concept taught in ${mod}: practical syntax + patterns for real programs.` },
      { front: `${topic} - one-line tip`, back: `Practice in the playground, then explain it aloud (Feynman technique).` },
      { front: `${topic} - interview opener`, back: `"I use ${topic} when I need ..." + concrete example from this lesson.` },
      { front: `Common pitfall`, back: `See Common Mistakes section - name the bug, then the fix.` },
    ],
    cheatSheet:
      profile.cheatSheet ??
      `## ${topic} cheat sheet\n\n| Item | Notes |\n|------|-------|\n| Purpose | ${topic} in everyday Python |\n| Syntax | See Syntax block |\n| Pattern | Prefer clarity over cleverness |\n| Debug | Reproduce -> isolate -> fix -> regression test |\n| Related | ${mod} module | next lesson in path |\n\n**Print tip:** Use dark mode -> browser print -> Save as PDF.`,
    revisionNotes:
      profile.revisionNotes ??
      `## Revision - ${topic}\n\n- **Definition:** Know it in one sentence.\n- **Syntax:** Write from memory once.\n- **Example:** Re-run the live example.\n- **Pitfalls:** Skim Common Mistakes.\n- **Quiz:** Retake until >=80%.\n- **Spaced rep:** Review flashcards tomorrow and in 3 days.`,
    summary:
      profile.summary ??
      `## Summary\n\nYou learned **${topic}** inside **${mod}** (${level}).\n\n- You can explain the idea and write working syntax\n- You practiced in the interactive playground\n- You prepared quiz, assignment, mini-project, and interview answers\n\n**Next:** continue the path - consistency beats intensity.`,
    commonMistakes:
      profile.commonMistakes ??
      `## Common mistakes\n\n1. Memorizing syntax without running it\n2. Ignoring error messages (read the last line first)\n3. Copy-pasting solutions you cannot explain\n4. Skipping edge cases (empty input, None, zero)\n5. Mixing tabs/spaces or unclear names`,
    debuggingTips:
      profile.debuggingTips ??
      `## Debugging tips\n\n1. **Reproduce** with the smallest script\n2. **Print / debugger** to inspect state\n3. **Binary search** the bug (comment half)\n4. **Ask AI Tutor** with your exact traceback\n5. **Write a regression test** once fixed`,
  };
}

export function generateLessonContent(
  lessonTitle: string,
  moduleTitle?: string,
): LessonContentBundle {
  const kind = classifyTopic(lessonTitle, moduleTitle);
  return baseBundle(kind, lessonTitle, moduleTitle);
}
