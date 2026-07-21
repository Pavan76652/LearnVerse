import type { RawModuleDef } from './types.js';

/** Standard lesson shells per module — content to be authored later */
function moduleLessons(moduleName: string, topics: string[]): string[] {
  return topics;
}

export const PYTHON_36_MODULES: Array<{ number: number; title: string; def: RawModuleDef }> = [
  {
    number: 1,
    title: 'Introduction',
    def: {
      title: 'Introduction',
      description: 'Welcome to Python — history, use cases, and how to learn effectively.',
      audienceLevel: 'absolute_beginner',
      chapters: [
        {
          title: 'Getting Oriented',
          lessons: moduleLessons('Introduction', [
            'What is Python and Why Learn It',
            'Python History and Philosophy',
            'Python Use Cases Across Industries',
            'How This Curriculum Works',
            'Setting Up Your Learning Path',
          ]),
        },
        {
          title: 'Python Ecosystem',
          lessons: moduleLessons('Introduction', [
            'The Python Community and PEPs',
            'Python vs Other Programming Languages',
            'Career Paths with Python',
            'Study Strategies for Beginners',
          ]),
        },
      ],
    },
  },
  {
    number: 2,
    title: 'Installation',
    def: {
      title: 'Installation',
      description: 'Install Python, configure your environment, and verify your setup.',
      audienceLevel: 'absolute_beginner',
      chapters: [
        {
          title: 'Installing Python',
          lessons: [
            'System Requirements for Python',
            'Installing Python on Windows',
            'Installing Python on macOS',
            'Installing Python on Linux',
            'Verifying Python Installation',
          ],
        },
        {
          title: 'Development Tools',
          lessons: [
            'Choosing an IDE or Code Editor',
            'Configuring VS Code for Python',
            'Running Python from the Terminal',
            'Troubleshooting Installation Issues',
          ],
        },
      ],
    },
  },
  {
    number: 3,
    title: 'Variables',
    def: {
      title: 'Variables',
      description: 'Variables, assignment, naming conventions, and memory basics.',
      audienceLevel: 'beginner',
      chapters: [
        {
          title: 'Variable Fundamentals',
          lessons: [
            'What is a Variable',
            'Creating and Assigning Variables',
            'Variable Naming Conventions (PEP 8)',
            'Reassigning and Updating Variables',
            'Multiple Assignment',
          ],
        },
        {
          title: 'Variable Concepts',
          lessons: [
            'Constants and Naming Patterns',
            'Variable Scope Preview',
            'Dynamic Typing Explained',
            'Variable Best Practices',
          ],
        },
      ],
    },
  },
  {
    number: 4,
    title: 'Data Types',
    def: {
      title: 'Data Types',
      description: 'All built-in Python data types and type checking.',
      audienceLevel: 'beginner',
      chapters: [
        {
          title: 'Built-in Types',
          lessons: [
            'Overview of Python Data Types',
            'Numeric Types: int, float, complex',
            'Text Type: str',
            'Boolean Type: bool',
            'The None Type',
          ],
        },
        {
          title: 'Type Operations',
          lessons: [
            'type() and isinstance()',
            'Type Conversion and Casting',
            'Mutable vs Immutable Types',
            'Choosing the Right Data Type',
          ],
        },
      ],
    },
  },
  {
    number: 5,
    title: 'Operators',
    def: {
      title: 'Operators',
      description: 'Arithmetic, comparison, logical, bitwise, and assignment operators.',
      audienceLevel: 'beginner',
      chapters: [
        {
          title: 'Core Operators',
          lessons: [
            'Arithmetic Operators',
            'Comparison Operators',
            'Logical Operators',
            'Assignment Operators',
            'Walrus Operator (:=)',
          ],
        },
        {
          title: 'Advanced Operators',
          lessons: [
            'Bitwise Operators',
            'Identity Operators: is, is not',
            'Membership Operators: in, not in',
            'Operator Precedence and Associativity',
          ],
        },
      ],
    },
  },
  {
    number: 6,
    title: 'Input Output',
    def: {
      title: 'Input Output',
      description: 'Reading user input and displaying output with print formatting.',
      audienceLevel: 'beginner',
      chapters: [
        {
          title: 'Output',
          lessons: [
            'print() Function Basics',
            'print() sep, end, and flush',
            'String Formatting with f-strings',
            'format() and % Formatting',
          ],
        },
        {
          title: 'Input',
          lessons: [
            'input() Function',
            'Input Validation Basics',
            'Reading and Writing Files Preview',
            'Building Interactive CLI Programs',
          ],
        },
      ],
    },
  },
  {
    number: 7,
    title: 'Conditional Statements',
    def: {
      title: 'Conditional Statements',
      description: 'if, elif, else, match-case, and conditional expressions.',
      audienceLevel: 'beginner',
      chapters: [
        {
          title: 'Branching Logic',
          lessons: [
            'if and else Statements',
            'elif Chains',
            'Nested Conditionals',
            'Ternary Conditional Expressions',
            'match-case (Python 3.10+)',
          ],
        },
        {
          title: 'Conditional Patterns',
          lessons: [
            'Truthiness and Falsiness',
            'Guard Clauses',
            'Conditional Best Practices',
          ],
        },
      ],
    },
  },
  {
    number: 8,
    title: 'Loops',
    def: {
      title: 'Loops',
      description: 'while loops, for loops, comprehensions, and loop control.',
      audienceLevel: 'beginner',
      chapters: [
        {
          title: 'Loop Constructs',
          lessons: [
            'while Loops',
            'for Loops and Iterables',
            'range() Function',
            'break, continue, and else',
            'enumerate() and zip()',
          ],
        },
        {
          title: 'Comprehensions',
          lessons: [
            'List Comprehensions',
            'Dict and Set Comprehensions',
            'Generator Expressions',
            'Nested Loops and Patterns',
          ],
        },
      ],
    },
  },
  {
    number: 9,
    title: 'Functions',
    def: {
      title: 'Functions',
      description: 'Defining functions, parameters, return values, and scope.',
      audienceLevel: 'beginner',
      chapters: [
        {
          title: 'Function Basics',
          lessons: [
            'Defining and Calling Functions',
            'Parameters and Arguments',
            'Return Values',
            'Default and Keyword Arguments',
            '*args and **kwargs',
          ],
        },
        {
          title: 'Advanced Functions',
          lessons: [
            'Function Annotations',
            'Recursion',
            'Closures Introduction',
            'Docstrings and Documentation',
          ],
        },
      ],
    },
  },
  {
    number: 10,
    title: 'Lambda',
    def: {
      title: 'Lambda',
      description: 'Anonymous functions, lambda expressions, and functional patterns.',
      audienceLevel: 'intermediate',
      chapters: [
        {
          title: 'Lambda Functions',
          lessons: [
            'Lambda Syntax and Basics',
            'Lambda with map(), filter(), reduce()',
            'Lambda vs Named Functions',
            'When to Use Lambda',
          ],
        },
        {
          title: 'Functional Patterns',
          lessons: [
            'Sorting with key Functions',
            'Callback Patterns',
            'Lambda Best Practices and Pitfalls',
          ],
        },
      ],
    },
  },
  {
    number: 11,
    title: 'Collections',
    def: {
      title: 'Collections',
      description: 'The collections module: deque, Counter, defaultdict, and more.',
      audienceLevel: 'intermediate',
      chapters: [
        {
          title: 'collections Module',
          lessons: [
            'collections.deque',
            'collections.Counter',
            'collections.defaultdict',
            'collections.OrderedDict and ChainMap',
            'collections.namedtuple',
          ],
        },
        {
          title: 'Collection Patterns',
          lessons: [
            'Choosing the Right Collection',
            'Performance Characteristics',
            'Custom Collection Patterns',
          ],
        },
      ],
    },
  },
  {
    number: 12,
    title: 'Strings',
    def: {
      title: 'Strings',
      description: 'String manipulation, methods, formatting, and encoding.',
      audienceLevel: 'beginner',
      chapters: [
        {
          title: 'String Operations',
          lessons: [
            'String Creation and Indexing',
            'String Slicing',
            'String Methods: strip, split, join',
            'String Methods: find, replace, count',
            'Case and Alignment Methods',
          ],
        },
        {
          title: 'Advanced Strings',
          lessons: [
            'String Formatting Deep Dive',
            'Unicode and Encodings',
            'bytes and bytearray',
            'String Performance Tips',
          ],
        },
      ],
    },
  },
  {
    number: 13,
    title: 'Lists',
    def: {
      title: 'Lists',
      description: 'List creation, manipulation, algorithms, and patterns.',
      audienceLevel: 'beginner',
      chapters: [
        {
          title: 'List Fundamentals',
          lessons: [
            'Creating and Accessing Lists',
            'List Methods: append, extend, insert',
            'List Methods: remove, pop, clear',
            'Sorting and Reversing Lists',
            'List Slicing and Copying',
          ],
        },
        {
          title: 'List Algorithms',
          lessons: [
            'Searching and Counting',
            'List Comprehension Patterns',
            'Nested Lists',
            'List Performance and Big-O',
          ],
        },
      ],
    },
  },
  {
    number: 14,
    title: 'Tuples',
    def: {
      title: 'Tuples',
      description: 'Immutable sequences, tuple packing, and named tuples.',
      audienceLevel: 'beginner',
      chapters: [
        {
          title: 'Tuple Basics',
          lessons: [
            'Creating and Accessing Tuples',
            'Tuple Immutability',
            'Tuple Packing and Unpacking',
            'Tuples vs Lists',
          ],
        },
        {
          title: 'Advanced Tuples',
          lessons: [
            'Named Tuples with collections.namedtuple',
            'Tuples as Dictionary Keys',
            'Tuple Use Cases and Patterns',
          ],
        },
      ],
    },
  },
  {
    number: 15,
    title: 'Sets',
    def: {
      title: 'Sets',
      description: 'Set operations, frozensets, and mathematical set logic.',
      audienceLevel: 'beginner',
      chapters: [
        {
          title: 'Set Operations',
          lessons: [
            'Creating Sets',
            'Adding and Removing Elements',
            'Set Union, Intersection, Difference',
            'Symmetric Difference and Subsets',
          ],
        },
        {
          title: 'Advanced Sets',
          lessons: [
            'frozenset',
            'Set Comprehensions',
            'When to Use Sets',
          ],
        },
      ],
    },
  },
  {
    number: 16,
    title: 'Dictionaries',
    def: {
      title: 'Dictionaries',
      description: 'Key-value mappings, dict methods, and advanced patterns.',
      audienceLevel: 'beginner',
      chapters: [
        {
          title: 'Dictionary Basics',
          lessons: [
            'Creating and Accessing Dictionaries',
            'Dictionary Methods: keys, values, items',
            'Adding, Updating, and Deleting Keys',
            'Dictionary Comprehensions',
          ],
        },
        {
          title: 'Advanced Dictionaries',
          lessons: [
            'Nested Dictionaries',
            'Merging Dictionaries',
            'Hashable Keys and Collisions',
            'Dictionary Performance',
          ],
        },
      ],
    },
  },
  {
    number: 17,
    title: 'File Handling',
    def: {
      title: 'File Handling',
      description: 'Reading, writing files, pathlib, and serialization formats.',
      audienceLevel: 'intermediate',
      chapters: [
        {
          title: 'File Operations',
          lessons: [
            'Opening and Closing Files',
            'Reading Text Files',
            'Writing Text Files',
            'Working with Binary Files',
            'File Paths with pathlib',
          ],
        },
        {
          title: 'Data Formats',
          lessons: [
            'CSV Files with csv Module',
            'JSON Serialization',
            'Context Managers for Files',
            'File Handling Best Practices',
          ],
        },
      ],
    },
  },
  {
    number: 18,
    title: 'Exception Handling',
    def: {
      title: 'Exception Handling',
      description: 'try/except, custom exceptions, and error handling patterns.',
      audienceLevel: 'intermediate',
      chapters: [
        {
          title: 'Exception Basics',
          lessons: [
            'try, except, else, finally',
            'Catching Specific Exceptions',
            'Raising Exceptions',
            'Exception Hierarchy',
          ],
        },
        {
          title: 'Advanced Exceptions',
          lessons: [
            'Custom Exception Classes',
            'Exception Chaining',
            'Exception Groups (3.11+)',
            'Error Handling Best Practices',
          ],
        },
      ],
    },
  },
  {
    number: 19,
    title: 'OOP',
    def: {
      title: 'OOP',
      description: 'Classes, inheritance, polymorphism, and object-oriented design.',
      audienceLevel: 'intermediate',
      chapters: [
        {
          title: 'Classes and Objects',
          lessons: [
            'Introduction to OOP',
            'Defining Classes and Objects',
            'Attributes and Methods',
            '__init__ and Instance State',
            'Properties and Encapsulation',
          ],
        },
        {
          title: 'OOP Advanced',
          lessons: [
            'Inheritance and super()',
            'Polymorphism and Duck Typing',
            'Magic Methods Overview',
            'Abstract Base Classes',
            'Composition vs Inheritance',
          ],
        },
      ],
    },
  },
  {
    number: 20,
    title: 'Modules',
    def: {
      title: 'Modules',
      description: 'Creating modules, imports, and Python module system.',
      audienceLevel: 'intermediate',
      chapters: [
        {
          title: 'Module System',
          lessons: [
            'Creating Python Modules',
            'import and from-import',
            'Module Search Path',
            '__name__ and __main__',
          ],
        },
        {
          title: 'Module Patterns',
          lessons: [
            'Relative Imports',
            'Module Reloading',
            'Organizing Large Codebases',
          ],
        },
      ],
    },
  },
  {
    number: 21,
    title: 'Packages',
    def: {
      title: 'Packages',
      description: 'Package structure, __init__.py, and distributing code.',
      audienceLevel: 'intermediate',
      chapters: [
        {
          title: 'Package Structure',
          lessons: [
            'What is a Python Package',
            '__init__.py and Package Exports',
            'Namespace Packages',
            'Package Layout Best Practices',
          ],
        },
        {
          title: 'Distribution',
          lessons: [
            'pyproject.toml Basics',
            'Building Packages',
            'Publishing to PyPI',
          ],
        },
      ],
    },
  },
  {
    number: 22,
    title: 'Virtual Environment',
    def: {
      title: 'Virtual Environment',
      description: 'venv, pip, dependency management, and reproducible environments.',
      audienceLevel: 'intermediate',
      chapters: [
        {
          title: 'Environment Management',
          lessons: [
            'Why Virtual Environments',
            'Creating venv',
            'Activating and Deactivating venv',
            'pip and requirements.txt',
          ],
        },
        {
          title: 'Modern Tooling',
          lessons: [
            'Poetry for Dependency Management',
            'pip-tools and Lock Files',
            'Environment Reproducibility',
          ],
        },
      ],
    },
  },
  {
    number: 23,
    title: 'Decorators',
    def: {
      title: 'Decorators',
      description: 'Function and class decorators, functools, and decorator patterns.',
      audienceLevel: 'advanced',
      chapters: [
        {
          title: 'Decorator Fundamentals',
          lessons: [
            'Functions as First-Class Objects',
            'Writing Simple Decorators',
            'Decorators with Arguments',
            'functools.wraps',
          ],
        },
        {
          title: 'Decorator Patterns',
          lessons: [
            'Class Decorators',
            'Built-in Decorators: property, staticmethod',
            'Decorator Patterns in Production',
          ],
        },
      ],
    },
  },
  {
    number: 24,
    title: 'Generators',
    def: {
      title: 'Generators',
      description: 'Generator functions, yield, and memory-efficient iteration.',
      audienceLevel: 'advanced',
      chapters: [
        {
          title: 'Generator Basics',
          lessons: [
            'Generator Functions and yield',
            'Generator Expressions',
            'yield from Delegation',
            'Generators vs Lists',
          ],
        },
        {
          title: 'Generator Patterns',
          lessons: [
            'Pipeline Processing with Generators',
            'Infinite Generators',
            'Generator Performance',
          ],
        },
      ],
    },
  },
  {
    number: 25,
    title: 'Iterators',
    def: {
      title: 'Iterators',
      description: 'Iterator protocol, custom iterators, and itertools.',
      audienceLevel: 'advanced',
      chapters: [
        {
          title: 'Iterator Protocol',
          lessons: [
            'Iterable vs Iterator',
            '__iter__ and __next__',
            'Creating Custom Iterators',
            'StopIteration',
          ],
        },
        {
          title: 'itertools',
          lessons: [
            'itertools Module Overview',
            'Infinite and Combinatoric Iterators',
            'Iterator Patterns and Use Cases',
          ],
        },
      ],
    },
  },
  {
    number: 26,
    title: 'Context Managers',
    def: {
      title: 'Context Managers',
      description: 'with statements, contextlib, and resource management.',
      audienceLevel: 'advanced',
      chapters: [
        {
          title: 'Context Manager Basics',
          lessons: [
            'The with Statement',
            '__enter__ and __exit__',
            'contextlib.contextmanager',
            'Nested Context Managers',
          ],
        },
        {
          title: 'Context Patterns',
          lessons: [
            'Custom Context Managers',
            'contextlib Utilities',
            'Resource Management Patterns',
          ],
        },
      ],
    },
  },
  {
    number: 27,
    title: 'Regular Expressions',
    def: {
      title: 'Regular Expressions',
      description: 'Pattern matching with the re module, groups, and flags.',
      audienceLevel: 'intermediate',
      chapters: [
        {
          title: 'Regex Fundamentals',
          lessons: [
            'Introduction to Regular Expressions',
            're.search, re.match, re.findall',
            'Character Classes and Quantifiers',
            'Groups and Capturing',
          ],
        },
        {
          title: 'Advanced Regex',
          lessons: [
            'Lookahead and Lookbehind',
            'Regex Flags',
            're.compile and Performance',
            'Regex Best Practices',
          ],
        },
      ],
    },
  },
  {
    number: 28,
    title: 'Multithreading',
    def: {
      title: 'Multithreading',
      description: 'threading module, locks, and thread-safe programming.',
      audienceLevel: 'advanced',
      chapters: [
        {
          title: 'Threading Basics',
          lessons: [
            'Concurrency vs Parallelism',
            'threading Module Basics',
            'Creating and Starting Threads',
            'Thread Synchronization with Locks',
          ],
        },
        {
          title: 'Threading Patterns',
          lessons: [
            'Thread Pools',
            'Queue-Based Communication',
            'GIL and Threading Limitations',
          ],
        },
      ],
    },
  },
  {
    number: 29,
    title: 'Multiprocessing',
    def: {
      title: 'Multiprocessing',
      description: 'Process-based parallelism, pools, and shared state.',
      audienceLevel: 'advanced',
      chapters: [
        {
          title: 'Multiprocessing Basics',
          lessons: [
            'multiprocessing Module',
            'Creating Processes',
            'Process Pools',
            'Queues and Pipes',
          ],
        },
        {
          title: 'Advanced Multiprocessing',
          lessons: [
            'Shared Memory and Managers',
            'concurrent.futures ProcessPoolExecutor',
            'When to Use Multiprocessing',
          ],
        },
      ],
    },
  },
  {
    number: 30,
    title: 'Async Programming',
    def: {
      title: 'Async Programming',
      description: 'asyncio, coroutines, async/await, and concurrent I/O.',
      audienceLevel: 'advanced',
      chapters: [
        {
          title: 'Asyncio Fundamentals',
          lessons: [
            'Introduction to async/await',
            'Coroutines and Event Loop',
            'asyncio Tasks and gather()',
            'Async Context Managers',
          ],
        },
        {
          title: 'Async Patterns',
          lessons: [
            'Async Iterators',
            'aiohttp and Async HTTP',
            'Async vs Threading Decision Guide',
          ],
        },
      ],
    },
  },
  {
    number: 31,
    title: 'Networking',
    def: {
      title: 'Networking',
      description: 'Sockets, HTTP, urllib, and network programming basics.',
      audienceLevel: 'professional',
      chapters: [
        {
          title: 'Network Fundamentals',
          lessons: [
            'TCP/IP and HTTP Overview',
            'socket Module Basics',
            'urllib and HTTP Requests',
            'Client-Server Architecture',
          ],
        },
        {
          title: 'Network Security',
          lessons: [
            'ssl and TLS Basics',
            'Network Error Handling',
            'Networking Best Practices',
          ],
        },
      ],
    },
  },
  {
    number: 32,
    title: 'APIs',
    def: {
      title: 'APIs',
      description: 'REST API design, FastAPI, Flask, and API consumption.',
      audienceLevel: 'professional',
      chapters: [
        {
          title: 'API Design',
          lessons: [
            'REST API Principles',
            'HTTP Methods and Status Codes',
            'JSON API Requests and Responses',
            'API Authentication Basics',
          ],
        },
        {
          title: 'Building APIs',
          lessons: [
            'FastAPI Introduction',
            'Flask REST Endpoints',
            'API Documentation with OpenAPI',
            'API Testing and Versioning',
          ],
        },
      ],
    },
  },
  {
    number: 33,
    title: 'Testing',
    def: {
      title: 'Testing',
      description: 'pytest, unittest, mocking, TDD, and test coverage.',
      audienceLevel: 'professional',
      chapters: [
        {
          title: 'Testing Fundamentals',
          lessons: [
            'Why Testing Matters',
            'unittest Module',
            'pytest Basics',
            'Test Fixtures and Parametrize',
          ],
        },
        {
          title: 'Advanced Testing',
          lessons: [
            'Mocking with unittest.mock',
            'Test Coverage with pytest-cov',
            'Test-Driven Development',
            'Integration Testing',
          ],
        },
      ],
    },
  },
  {
    number: 34,
    title: 'Logging',
    def: {
      title: 'Logging',
      description: 'logging module, handlers, formatters, and production logging.',
      audienceLevel: 'professional',
      chapters: [
        {
          title: 'Logging Basics',
          lessons: [
            'logging Module Overview',
            'Log Levels and Messages',
            'Handlers and Formatters',
            'Logging Configuration',
          ],
        },
        {
          title: 'Production Logging',
          lessons: [
            'Structured Logging',
            'Rotating File Handlers',
            'Logging Best Practices',
          ],
        },
      ],
    },
  },
  {
    number: 35,
    title: 'Best Practices',
    def: {
      title: 'Best Practices',
      description: 'PEP 8, clean code, type hints, linting, and Python idioms.',
      audienceLevel: 'professional',
      chapters: [
        {
          title: 'Code Quality',
          lessons: [
            'PEP 8 Style Guide Deep Dive',
            'Type Hints and mypy',
            'Linting with ruff',
            'Code Formatting with Black',
          ],
        },
        {
          title: 'Pythonic Code',
          lessons: [
            'The Zen of Python',
            'EAFP vs LBYL',
            'Python Idioms and Patterns',
            'Code Review Checklist',
          ],
        },
      ],
    },
  },
  {
    number: 36,
    title: 'Project Architecture',
    def: {
      title: 'Project Architecture',
      description: 'Project structure, design patterns, clean architecture, and scalability.',
      audienceLevel: 'professional',
      chapters: [
        {
          title: 'Architecture Fundamentals',
          lessons: [
            'Project Directory Structure',
            'Separation of Concerns',
            'Configuration Management',
            'Dependency Injection',
          ],
        },
        {
          title: 'Scalable Design',
          lessons: [
            'Layered Architecture',
            'Design Patterns in Python',
            'Clean Architecture Principles',
            'Capstone Project Planning',
          ],
        },
      ],
    },
  },
];

export const PYTHON_36_MODULE_DEFS: RawModuleDef[] = PYTHON_36_MODULES.map((m) => m.def);
