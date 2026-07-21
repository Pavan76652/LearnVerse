/**
 * Topic order aligned with the W3Schools Python tutorial sequence
 * (content reference only — presentation is original LearnVerse UX).
 * https://www.w3schools.com/python/default.asp
 */
export type W3TopicGroup = {
  id: string;
  title: string;
  blurb: string;
  topics: string[];
};

export const W3_PYTHON_TOPIC_SEQUENCE: W3TopicGroup[] = [
  {
    id: 'start',
    title: 'Get started',
    blurb: 'Meet Python, set up your tools, and write your first lines.',
    topics: ['Intro', 'Get Started', 'Syntax', 'Output / print', 'Comments'],
  },
  {
    id: 'data',
    title: 'Data & values',
    blurb: 'Store, name, and transform the building blocks of every program.',
    topics: [
      'Variables',
      'Data Types',
      'Numbers',
      'Casting',
      'Strings',
      'Booleans',
      'Operators',
      'None',
    ],
  },
  {
    id: 'collections',
    title: 'Collections',
    blurb: 'Organize many values — lists, tuples, sets, and dictionaries.',
    topics: ['Lists', 'Tuples', 'Sets', 'Dictionaries', 'Arrays'],
  },
  {
    id: 'control',
    title: 'Control flow',
    blurb: 'Decide, branch, and repeat with clarity.',
    topics: ['If…Else', 'Match', 'While Loops', 'For Loops', 'Range', 'Iterators'],
  },
  {
    id: 'functions',
    title: 'Functions & modules',
    blurb: 'Package logic, reuse code, and tap the ecosystem.',
    topics: ['Functions', 'Lambda', 'Modules', 'PIP', 'VirtualEnv', 'Dates', 'Math', 'JSON', 'RegEx'],
  },
  {
    id: 'oop',
    title: 'Classes & OOP',
    blurb: 'Blueprints, objects, and professional structure.',
    topics: [
      'Classes / Objects',
      '__init__',
      'self',
      'Properties',
      'Methods',
      'Inheritance',
      'Polymorphism',
      'Encapsulation',
      'Inner Classes',
    ],
  },
  {
    id: 'files-safety',
    title: 'Files & safety',
    blurb: 'Read the world, write results, and fail gracefully.',
    topics: ['File Handling', 'Read / Write / Delete', 'Try…Except', 'User Input', 'String Formatting'],
  },
];
