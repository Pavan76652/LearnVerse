import type { RawModuleDef } from '../types.js';

export const M11: RawModuleDef = {
  title: 'Testing, Debugging & Code Quality',
  description: 'Unit testing, TDD, debugging tools, linting, and code quality practices.',
  audienceLevel: 'intermediate',
  chapters: [
    {
      title: 'Testing with pytest',
      lessons: [
        'Why Testing Matters',
        'Writing Your First pytest Test',
        'Test Fixtures and conftest.py',
        'Parametrized Tests',
        'Mocking with unittest.mock',
        'pytest-cov and Coverage Reports',
        'Test-Driven Development (TDD)',
        'Integration vs Unit Tests',
      ],
    },
    {
      title: 'Debugging and Quality',
      lessons: [
        'pdb Debugger Essentials',
        'IDE Debugging Techniques',
        'logging vs print Debugging',
        'Profiling with cProfile',
        'Linting with ruff and flake8',
        'Type Checking with mypy',
        'Black, isort, and Code Formatting',
        'Pre-commit Hooks',
      ],
    },
  ],
};

export const M12: RawModuleDef = {
  title: 'Advanced Python Language Features',
  description: 'Decorators, metaclasses, descriptors, and advanced language mechanics.',
  audienceLevel: 'advanced',
  chapters: [
    {
      title: 'Decorators',
      lessons: [
        'Functions as First-Class Objects',
        'Writing Simple Decorators',
        'Decorators with Arguments',
        'functools.wraps and Metadata',
        'Class Decorators',
        'Built-in Decorators: @property, @staticmethod',
        'Decorator Patterns in Production',
      ],
    },
    {
      title: 'Metaprogramming',
      lessons: [
        'Introspection: dir(), getattr(), hasattr()',
        'Dynamic Attribute Access',
        'Metaclasses Fundamentals',
        'Custom Metaclasses',
        'Descriptors Deep Dive',
        '__slots__ and Memory Layout',
        'exec(), eval(), and compile() — Safely',
      ],
    },
    {
      title: 'Advanced Typing',
      lessons: [
        'Type Hints Deep Dive',
        'Generic Types with typing.Generic',
        'Union, Optional, and Literal',
        'Protocol and Structural Subtyping',
        'TypedDict and NamedTuple',
        'TypeVar and Bounded Types',
      ],
    },
  ],
};

export const M13: RawModuleDef = {
  title: 'Concurrency & Parallelism',
  description: 'Threading, multiprocessing, asyncio, and concurrent programming patterns.',
  audienceLevel: 'advanced',
  chapters: [
    {
      title: 'Threading and Multiprocessing',
      lessons: [
        'Concurrency vs Parallelism',
        'threading Module Basics',
        'Thread Safety and Locks',
        'multiprocessing Module',
        'Process Pools and Queues',
        'concurrent.futures: ThreadPoolExecutor',
        'concurrent.futures: ProcessPoolExecutor',
        'GIL and Its Implications',
      ],
    },
    {
      title: 'Asyncio',
      lessons: [
        'Introduction to async/await',
        'Coroutines and Event Loop',
        'asyncio Tasks and gather()',
        'Async Context Managers',
        'Async Iterators and Generators',
        'aiohttp for Async HTTP',
        'Async Patterns and Pitfalls',
        'asyncio vs Threading Decision Guide',
      ],
    },
  ],
};

export const M14: RawModuleDef = {
  title: 'Performance & Optimization',
  description: 'Profiling, optimization techniques, C extensions, and high-performance Python.',
  audienceLevel: 'advanced',
  chapters: [
    {
      title: 'Profiling and Optimization',
      lessons: [
        'Measuring Performance: timeit',
        'cProfile and line_profiler',
        'memory_profiler and Tracemalloc',
        'Algorithmic Optimization',
        'Data Structure Optimization',
        'Cython and Compiled Extensions',
        'NumPy Vectorization Basics',
        'When to Optimize and When Not To',
      ],
    },
    {
      title: 'Caching and Efficiency',
      lessons: [
        'functools.lru_cache Patterns',
        'functools.cache (Python 3.9+)',
        'Weak References with weakref',
        '__slots__ and __dict__ Trade-offs',
        'Interning and String Optimization',
        'Benchmarking Best Practices',
      ],
    },
  ],
};

export const M15: RawModuleDef = {
  title: 'Design Patterns & Software Architecture',
  description: 'Gang of Four patterns, clean architecture, and scalable Python design.',
  audienceLevel: 'advanced',
  chapters: [
    {
      title: 'Design Patterns',
      lessons: [
        'Creational Patterns: Singleton, Factory',
        'Creational Patterns: Builder, Prototype',
        'Structural Patterns: Adapter, Decorator',
        'Structural Patterns: Facade, Proxy',
        'Behavioral Patterns: Observer, Strategy',
        'Behavioral Patterns: Command, Iterator',
        'Dependency Injection in Python',
      ],
    },
    {
      title: 'Architecture',
      lessons: [
        'Clean Architecture Principles',
        'Layered Architecture',
        'Hexagonal Architecture (Ports & Adapters)',
        'Domain-Driven Design Basics',
        'Event-Driven Architecture',
        'CQRS and Event Sourcing Intro',
        'Building Maintainable Codebases',
      ],
    },
  ],
};
