import type { RawModuleDef } from '../types.js';

export const M06: RawModuleDef = {
  title: 'Object-Oriented Programming',
  description: 'Classes, inheritance, polymorphism, magic methods, and OOP design.',
  audienceLevel: 'intermediate',
  chapters: [
    {
      title: 'Classes and Objects',
      lessons: [
        'Introduction to OOP Concepts',
        'Defining Classes and Creating Objects',
        'Instance Attributes and Methods',
        'Class Attributes and Methods',
        'The self Parameter',
        'Constructor __init__ and __del__',
        'Property Decorators and Getters/Setters',
        'Dataclasses (Python 3.7+)',
      ],
    },
    {
      title: 'Inheritance and Polymorphism',
      lessons: [
        'Single Inheritance',
        'Method Overriding and super()',
        'Multiple Inheritance and MRO',
        'Abstract Base Classes (abc module)',
        'Polymorphism and Duck Typing',
        'Composition vs Inheritance',
        'Mixins and Trait Patterns',
      ],
    },
    {
      title: 'Magic Methods and Protocols',
      lessons: [
        'String Representation: __str__ and __repr__',
        'Comparison Methods: __eq__, __lt__, etc.',
        'Arithmetic Magic Methods',
        'Container Methods: __len__, __getitem__',
        'Context Managers: __enter__ and __exit__',
        'Callable Objects: __call__',
        'Iterator Protocol: __iter__ and __next__',
        'Descriptor Protocol',
      ],
    },
    {
      title: 'OOP Design',
      lessons: [
        'SOLID Principles in Python',
        'Encapsulation and Private Attributes',
        'Class vs Static Methods',
        'Slots for Memory Optimization',
        'Enums with enum Module',
        'Building a Class Hierarchy Project',
      ],
    },
  ],
};

export const M07: RawModuleDef = {
  title: 'Error Handling & File I/O',
  description: 'Exceptions, context managers, file operations, and serialization.',
  audienceLevel: 'intermediate',
  chapters: [
    {
      title: 'Exception Handling',
      lessons: [
        'try, except, else, finally Blocks',
        'Catching Specific Exceptions',
        'Raising Exceptions with raise',
        'Custom Exception Classes',
        'Exception Chaining and from',
        'Exception Groups (Python 3.11+)',
        'Best Practices for Error Handling',
        'Logging Exceptions',
      ],
    },
    {
      title: 'File Operations',
      lessons: [
        'Opening and Closing Files',
        'Reading and Writing Text Files',
        'Working with Binary Files',
        'File Paths with pathlib',
        'os and shutil Modules',
        'CSV Files with csv Module',
        'JSON Serialization',
        'Pickle and Safe Serialization',
      ],
    },
  ],
};

export const M08: RawModuleDef = {
  title: 'Modules, Packages & Environments',
  description: 'Code organization, imports, packaging, and dependency management.',
  audienceLevel: 'intermediate',
  chapters: [
    {
      title: 'Modules and Imports',
      lessons: [
        'Creating and Importing Modules',
        'from import and Aliases',
        'Package Structure with __init__.py',
        'Relative vs Absolute Imports',
        '__name__ and __main__ Guard',
        'Module Search Path and sys.path',
        'Reloading Modules with importlib',
      ],
    },
    {
      title: 'Packaging and Dependencies',
      lessons: [
        'pip, requirements.txt, and pip freeze',
        'Virtual Environments Deep Dive',
        'Poetry and Modern Dependency Management',
        'pyproject.toml and PEP 517/518',
        'Building Distributable Packages',
        'Publishing to PyPI',
        'Semantic Versioning',
      ],
    },
  ],
};

export const M09: RawModuleDef = {
  title: 'Functional Programming',
  description: 'Higher-order functions, iterators, generators, and functional patterns.',
  audienceLevel: 'intermediate',
  chapters: [
    {
      title: 'Functional Concepts',
      lessons: [
        'Pure Functions and Side Effects',
        'map(), filter(), and reduce()',
        'functools Module: partial, wraps',
        'functools.lru_cache for Memoization',
        'itertools Module Essentials',
        'functools.singledispatch',
        'Partial Application and Currying',
      ],
    },
    {
      title: 'Iterators and Generators',
      lessons: [
        'Iterator Protocol Deep Dive',
        'Creating Custom Iterators',
        'Generator Functions with yield',
        'yield from and Delegation',
        'Generator Expressions vs List Comprehensions',
        'itertools Advanced Patterns',
        'Coroutines Introduction',
      ],
    },
  ],
};

export const M10: RawModuleDef = {
  title: 'Python Standard Library Mastery',
  description: 'Essential stdlib modules every Python developer must know.',
  audienceLevel: 'intermediate',
  chapters: [
    {
      title: 'Date, Time, and Data',
      lessons: [
        'datetime Module: dates and times',
        'time Module and Timestamps',
        'calendar Module',
        'zoneinfo and Timezone Handling',
        'json, toml, and yaml Parsing',
        'xml.etree for XML Processing',
      ],
    },
    {
      title: 'System and OS',
      lessons: [
        'os Module: Environment and Paths',
        'subprocess for Running Commands',
        'sys Module: argv and exit',
        'argparse for CLI Applications',
        'logging Module Fundamentals',
        'logging Configuration and Handlers',
        'configparser for INI Files',
      ],
    },
    {
      title: 'Networking and Internet',
      lessons: [
        'urllib and HTTP Requests',
        'http.server Basics',
        'socket Programming Introduction',
        'email Module Basics',
        'webbrowser and URL Handling',
        'hashlib for Hashing',
        'secrets Module for Security',
        'ssl and TLS Basics',
      ],
    },
  ],
};
