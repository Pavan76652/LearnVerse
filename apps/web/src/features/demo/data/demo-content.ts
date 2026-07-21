export const DEMO_STATS = [
  { label: 'Active learners', value: '12,400+', detail: 'across 48 countries' },
  { label: 'Lessons completed', value: '2.1M', detail: 'and counting' },
  { label: 'Average rating', value: '4.9/5', detail: 'from 3,200 reviews' },
  { label: 'Certificates issued', value: '18,500', detail: 'verified credentials' },
] as const;

export const DEMO_FEATURES = [
  {
    title: 'AI Learning Engine',
    description: 'Adaptive lessons with rich markdown, diagrams, animations, and interactive blocks that respond to your pace.',
    icon: 'sparkles',
    gradient: 'from-blue-500/20 to-violet-500/20',
  },
  {
    title: 'AI Tutor',
    description: 'Context-aware tutoring in 14 modes — hints, code review, flashcards, interview prep, and personalized study plans.',
    icon: 'bot',
    gradient: 'from-violet-500/20 to-fuchsia-500/20',
  },
  {
    title: 'Gamification',
    description: 'Earn XP, coins, badges, and achievements. Compete on leaderboards and complete weekly challenges.',
    icon: 'trophy',
    gradient: 'from-amber-500/20 to-orange-500/20',
  },
  {
    title: 'Code Playground',
    description: 'Run Python and JavaScript in-browser with Monaco editor, instant feedback, and execution analytics.',
    icon: 'terminal',
    gradient: 'from-emerald-500/20 to-teal-500/20',
  },
  {
    title: 'Visual Learning',
    description: 'Algorithm visualizers, flowcharts, ML diagrams, and D3-powered interactive explanations.',
    icon: 'layers',
    gradient: 'from-cyan-500/20 to-blue-500/20',
  },
  {
    title: 'Admin CMS',
    description: 'Drag-and-drop lesson builder, version history, autosave, and publish workflows for course creators.',
    icon: 'layout',
    gradient: 'from-rose-500/20 to-pink-500/20',
  },
] as const;

export const DEMO_ROADMAP = [
  { phase: '01', title: 'Foundations', weeks: 'Weeks 1–2', topics: ['Setup & environment', 'Core syntax', 'Problem solving'] },
  { phase: '02', title: 'Build', weeks: 'Weeks 3–5', topics: ['Projects & APIs', 'Testing & debugging', 'Code reviews'] },
  { phase: '03', title: 'Master', weeks: 'Weeks 6–8', topics: ['Capstone project', 'Interview prep', 'Certificate'] },
] as const;

export const DEMO_COURSES = [
  {
    title: 'Python Complete',
    subtitle: 'From first principles to confident projects',
    level: 'Beginner',
    duration: 'Self-paced',
    students: 'Beta',
    progress: 0,
    tags: ['Python', 'Beginner'],
    gradient: 'from-sky-600 to-slate-800',
  },
] as const;

export const DEMO_TESTIMONIALS = [
  {
    quote: 'The AI tutor explained recursion better than any textbook. I went from confused to confident in one evening.',
    name: 'Priya Sharma',
    role: 'Software Engineer · Bangalore',
    avatar: 'PS',
    rating: 5,
  },
  {
    quote: 'Gamification kept me consistent — 14-day streak and I finally finished my first full-stack course.',
    name: 'Jordan Lee',
    role: 'Career switcher · Austin',
    avatar: 'JL',
    rating: 5,
  },
  {
    quote: 'The code playground and visualizers made algorithms click. This feels like the future of learning.',
    name: 'Sam Okonkwo',
    role: 'CS Student · Lagos',
    avatar: 'SO',
    rating: 5,
  },
] as const;

export const DEMO_TUTOR_MESSAGES = [
  { role: 'user' as const, text: 'Can you explain list comprehensions simply?' },
  { role: 'assistant' as const, text: 'Think of a list comprehension as a compact loop. `[x*2 for x in range(5)]` doubles each number 0–4 in one line.' },
  { role: 'user' as const, text: 'Show me a real-world example.' },
  { role: 'assistant' as const, text: 'Filtering emails: `[e for e in emails if e.unread]` — same pattern, applied to objects.' },
] as const;

export const DEMO_PLAYGROUND_CODE = `def fibonacci(n: int) -> list[int]:
    """Generate first n Fibonacci numbers."""
    seq = [0, 1]
    while len(seq) < n:
        seq.append(seq[-1] + seq[-2])
    return seq[:n]

print(fibonacci(10))`;

export const DEMO_PLAYGROUND_OUTPUT = '[0, 1, 1, 2, 3, 5, 8, 13, 21, 34]';
