import type { RawModuleDef } from '../types.js';

export const M01: RawModuleDef = {
  title: 'Getting Started with Python',
  description: 'Absolute beginner introduction to Python, tooling, and the programming mindset.',
  audienceLevel: 'absolute_beginner',
  chapters: [
    {
      title: 'Welcome to Python',
      lessons: [
        'What is Python and Why Learn It',
        'Python Use Cases: Web, Data, AI, Automation',
        'How Python Compares to Other Languages',
        'The Python Community and Ecosystem',
        'Setting Learning Goals and Study Habits',
        'How This Curriculum Is Structured',
        'Installing Python on Windows',
        'Installing Python on macOS and Linux',
      ],
    },
    {
      title: 'Your First Programs',
      lessons: [
        'Choosing an IDE: VS Code, PyCharm, and Jupyter',
        'The Python REPL and Interactive Mode',
        'Writing Your First Hello World Program',
        'Running Python Scripts from the Terminal',
        'Understanding the Python Interpreter',
        'Comments, Docstrings, and Code Readability',
        'PEP 8 Style Guide Essentials',
        'Python 2 vs Python 3 — What You Need to Know',
      ],
    },
    {
      title: 'Development Environment',
      lessons: [
        'pip and Installing Third-Party Packages',
        'Introduction to Virtual Environments',
        'Creating and Activating venv',
        'Jupyter Notebooks for Learning',
        'Using Git for Python Projects',
        'Project Structure Best Practices',
      ],
    },
  ],
};

export const M02: RawModuleDef = {
  title: 'Python Fundamentals & Data Types',
  description: 'Core syntax, variables, operators, and all built-in data types.',
  audienceLevel: 'beginner',
  chapters: [
    {
      title: 'Variables and Operators',
      lessons: [
        'Variables, Assignment, and Naming Conventions',
        'Arithmetic Operators and Expressions',
        'Comparison and Logical Operators',
        'Bitwise Operators',
        'Assignment Operators and Walrus Operator',
        'Operator Precedence and Associativity',
        'Truthiness, Falsiness, and Short-Circuit Evaluation',
        'Type Annotations Introduction',
      ],
    },
    {
      title: 'Numeric Types',
      lessons: [
        'Integers and Arbitrary Precision',
        'Floating-Point Numbers and Precision Issues',
        'Complex Numbers',
        'The math Module',
        'The random Module',
        'decimal Module for Financial Calculations',
        'fractions Module for Rational Numbers',
      ],
    },
    {
      title: 'Strings and Text',
      lessons: [
        'String Creation and Basic Operations',
        'String Indexing and Slicing',
        'String Methods: strip, split, join',
        'String Formatting: f-strings',
        'String Formatting: format() and %',
        'Regular Expressions with re Module',
        'Unicode, Encodings, and UTF-8',
        'Working with bytes and bytearray',
      ],
    },
    {
      title: 'Booleans, None, and Type System',
      lessons: [
        'Boolean Type and bool() Function',
        'The None Type and Null Patterns',
        'type() and isinstance()',
        'Type Conversion: int(), float(), str()',
        'Dynamic Typing vs Static Typing',
        'Input with input() and Validation',
        'Output with print() and sep/end',
      ],
    },
  ],
};

export const M03: RawModuleDef = {
  title: 'Control Flow & Loops',
  description: 'Conditional logic, loops, comprehensions, and program flow control.',
  audienceLevel: 'beginner',
  chapters: [
    {
      title: 'Conditional Statements',
      lessons: [
        'if, elif, else Statements',
        'Nested Conditionals',
        'Ternary Conditional Expressions',
        'match-case Statements (Python 3.10+)',
        'Guard Clauses and Early Returns',
        'Boolean Logic in Practice',
        'Comparing Sequences and Objects',
      ],
    },
    {
      title: 'Loops',
      lessons: [
        'while Loops and Infinite Loop Prevention',
        'for Loops and Iteration Protocol',
        'range() Function Deep Dive',
        'break, continue, and else on Loops',
        'enumerate() and zip()',
        'Nested Loops and Loop Patterns',
        'Loop Performance Considerations',
      ],
    },
    {
      title: 'Comprehensions',
      lessons: [
        'List Comprehensions',
        'Dict Comprehensions',
        'Set Comprehensions',
        'Generator Expressions',
        'Comprehension Patterns and Anti-Patterns',
        'Filtering and Mapping with Comprehensions',
      ],
    },
  ],
};

export const M04: RawModuleDef = {
  title: 'Functions & Scope',
  description: 'Defining functions, parameters, scope, closures, and functional basics.',
  audienceLevel: 'beginner',
  chapters: [
    {
      title: 'Function Basics',
      lessons: [
        'Defining and Calling Functions',
        'Parameters and Arguments',
        'Return Values and Multiple Returns',
        'Default Parameter Values',
        'Keyword Arguments',
        'Arbitrary Arguments: *args',
        'Keyword Arbitrary Arguments: **kwargs',
        'Function Annotations and Type Hints',
      ],
    },
    {
      title: 'Scope and Closures',
      lessons: [
        'Local, Enclosing, Global, and Built-in Scope (LEGB)',
        'The global and nonlocal Keywords',
        'Closures and Factory Functions',
        'Lambda Functions',
        'Recursion Fundamentals',
        'Recursion vs Iteration',
      ],
    },
  ],
};

export const M05: RawModuleDef = {
  title: 'Data Structures Deep Dive',
  description: 'Lists, tuples, dicts, sets, collections, and algorithmic thinking.',
  audienceLevel: 'beginner',
  chapters: [
    {
      title: 'Lists and Tuples',
      lessons: [
        'Lists: Creation, Indexing, and Slicing',
        'Lists: append, extend, insert, remove',
        'Lists: sort, reverse, and sorted()',
        'List Algorithms: Search and Insert',
        'Tuples and Named Tuples',
        'Tuples as Immutable Sequences',
        'Unpacking and Star Unpacking',
        'Shallow vs Deep Copy',
      ],
    },
    {
      title: 'Dictionaries and Sets',
      lessons: [
        'Dictionaries: Creation and Access',
        'Dictionary Methods: keys, values, items',
        'Dictionary Comprehensions and Merging',
        'defaultdict, Counter, and OrderedDict',
        'Sets: Union, Intersection, Difference',
        'frozenset and Immutable Sets',
        'Hashable Types and Dictionary Keys',
        'ChainMap and Mapping Patterns',
      ],
    },
    {
      title: 'Collections and Algorithms',
      lessons: [
        'collections.deque for Queues',
        'collections.namedtuple',
        'heapq for Priority Queues',
        'bisect for Sorted Lists',
        'Big O Notation for Python Structures',
        'Choosing the Right Data Structure',
      ],
    },
  ],
};
