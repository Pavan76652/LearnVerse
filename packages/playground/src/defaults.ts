import type { PlaygroundFile, PlaygroundLanguage, PlaygroundMode, PlaygroundState } from './types.js';

function uid(): string {
  return globalThis.crypto.randomUUID();
}

export function createFile(
  name: string,
  language: PlaygroundLanguage,
  content: string,
  isEntry = false,
): PlaygroundFile {
  return { id: uid(), name, language, content, isEntry };
}

export const DEFAULT_WEB_FILES: PlaygroundFile[] = [
  createFile(
    'index.html',
    'html',
    `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Playground</title>
</head>
<body>
  <main>
    <h1>Hello, Learnverse!</h1>
    <p>Edit HTML, CSS, and JavaScript to see live preview.</p>
    <button id="btn">Click me</button>
    <p id="output"></p>
  </main>
</body>
</html>`,
    true,
  ),
  createFile(
    'styles.css',
    'css',
    `body {
  font-family: system-ui, sans-serif;
  margin: 0;
  padding: 2rem;
  background: #0f172a;
  color: #f8fafc;
}

main {
  max-width: 640px;
  margin: 0 auto;
}

button {
  background: #6366f1;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  cursor: pointer;
}

button:hover {
  background: #4f46e5;
}`,
  ),
  createFile(
    'script.js',
    'javascript',
    `const btn = document.getElementById('btn');
const output = document.getElementById('output');
let count = 0;

btn.addEventListener('click', () => {
  count += 1;
  output.textContent = \`Clicked \${count} time(s)\`;
  console.log('Button clicked', count);
});`,
  ),
];

export const DEFAULT_SCRIPT_FILES: Record<'javascript' | 'typescript' | 'python', PlaygroundFile[]> = {
  javascript: [
    createFile(
      'main.js',
      'javascript',
      `// JavaScript playground
function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

for (let i = 0; i < 10; i++) {
  console.log(\`fib(\${i}) = \${fibonacci(i)}\`);
}`,
      true,
    ),
  ],
  typescript: [
    createFile(
      'main.ts',
      'typescript',
      `// TypeScript playground
interface User {
  name: string;
  role: 'student' | 'instructor';
}

const user: User = { name: 'Pavan', role: 'student' };
console.log(\`Hello, \${user.name} (\${user.role})\`);

const nums: number[] = [1, 2, 3, 4, 5];
console.log('Sum:', nums.reduce((a, b) => a + b, 0));`,
      true,
    ),
  ],
  python: [
    createFile(
      'main.py',
      'python',
      '# Start coding here\n',
      true,
    ),
  ],
};

export const DEFAULT_SQL_FILES: PlaygroundFile[] = [
  createFile(
    'query.sql',
    'sql',
    `-- SQL playground (SQLite)
CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL
);

INSERT INTO users (name, role) VALUES ('Alice', 'student');
INSERT INTO users (name, role) VALUES ('Bob', 'instructor');
INSERT INTO users (name, role) VALUES ('Charlie', 'student');

SELECT name, role FROM users ORDER BY name;

SELECT role, COUNT(*) AS count FROM users GROUP BY role;`,
    true,
  ),
  createFile(
    'schema.sql',
    'sql',
    `-- Optional schema reference
-- Tables are created in query.sql for this sandbox.`,
  ),
];

export function getDefaultFiles(mode: PlaygroundMode, language?: PlaygroundLanguage): PlaygroundFile[] {
  switch (mode) {
    case 'web':
      return DEFAULT_WEB_FILES.map((f) => ({ ...f, id: uid() }));
    case 'sql':
      return DEFAULT_SQL_FILES.map((f) => ({ ...f, id: uid() }));
    case 'script':
      if (language === 'python') return DEFAULT_SCRIPT_FILES.python.map((f) => ({ ...f, id: uid() }));
      if (language === 'typescript') return DEFAULT_SCRIPT_FILES.typescript.map((f) => ({ ...f, id: uid() }));
      return DEFAULT_SCRIPT_FILES.javascript.map((f) => ({ ...f, id: uid() }));
    default:
      return DEFAULT_SCRIPT_FILES.javascript.map((f) => ({ ...f, id: uid() }));
  }
}

export function createInitialState(mode: PlaygroundMode = 'web', title = 'Untitled Playground'): PlaygroundState {
  const files = getDefaultFiles(mode);
  return {
    title,
    mode,
    activeFileId: files.find((f) => f.isEntry)?.id ?? files[0]!.id,
    files,
    console: [],
    output: '',
    stderr: '',
    isRunning: false,
  };
}
