import type { RawModuleDef } from '../types.js';

export const M16: RawModuleDef = {
  title: 'Web Development with Python',
  description: 'Full-stack web development with Flask, Django, FastAPI, and modern patterns.',
  audienceLevel: 'professional',
  chapters: [
    {
      title: 'Web Fundamentals',
      lessons: [
        'HTTP Protocol: Methods, Headers, Status Codes',
        'REST API Design Principles',
        'HTML, CSS, and JavaScript Basics for Python Devs',
        'WSGI and ASGI Explained',
        'Cookies, Sessions, and Authentication',
        'CORS and Security Headers',
      ],
    },
    {
      title: 'Flask',
      lessons: [
        'Flask Application Structure',
        'Routing and URL Building',
        'Templates with Jinja2',
        'Forms and WTForms',
        'Flask Blueprints and Extensions',
        'Flask-SQLAlchemy Integration',
        'Flask REST APIs',
      ],
    },
    {
      title: 'Django',
      lessons: [
        'Django MTV Architecture',
        'Models, Migrations, and ORM',
        'Views, URLs, and Templates',
        'Django Admin and Forms',
        'Django REST Framework',
        'Authentication and Permissions',
        'Django Middleware and Signals',
      ],
    },
    {
      title: 'FastAPI',
      lessons: [
        'FastAPI Project Setup',
        'Path and Query Parameters',
        'Request Bodies and Pydantic Models',
        'Dependency Injection in FastAPI',
        'FastAPI Authentication: OAuth2, JWT',
        'WebSockets with FastAPI',
        'FastAPI Testing and Deployment',
      ],
    },
  ],
};

export const M17: RawModuleDef = {
  title: 'Data Science & Analytics',
  description: 'NumPy, Pandas, Matplotlib, Seaborn, and the data science workflow.',
  audienceLevel: 'professional',
  chapters: [
    {
      title: 'NumPy',
      lessons: [
        'NumPy Arrays and ndarray',
        'Array Indexing and Broadcasting',
        'Vectorized Operations',
        'Linear Algebra with NumPy',
        'Random Number Generation',
        'NumPy Performance Tips',
      ],
    },
    {
      title: 'Pandas',
      lessons: [
        'Series and DataFrame Basics',
        'Reading and Writing Data',
        'Data Cleaning and Missing Values',
        'Filtering, Grouping, and Aggregation',
        'Merging and Joining DataFrames',
        'Pivot Tables and Reshaping',
        'Time Series with Pandas',
        'Pandas Performance Optimization',
      ],
    },
    {
      title: 'Visualization',
      lessons: [
        'Matplotlib Fundamentals',
        'Seaborn Statistical Plots',
        'Plotly Interactive Charts',
        'Data Storytelling Principles',
        'Dashboard Building Basics',
        'Exploratory Data Analysis Workflow',
      ],
    },
  ],
};

export const M18: RawModuleDef = {
  title: 'Databases & ORM',
  description: 'SQL, database design, SQLAlchemy, and data persistence patterns.',
  audienceLevel: 'professional',
  chapters: [
    {
      title: 'SQL Fundamentals',
      lessons: [
        'Relational Database Concepts',
        'SELECT, INSERT, UPDATE, DELETE',
        'JOINs and Subqueries',
        'Indexes and Query Optimization',
        'Transactions and ACID Properties',
        'Database Normalization',
        'SQLite with Python',
      ],
    },
    {
      title: 'ORM and Advanced DB',
      lessons: [
        'SQLAlchemy Core',
        'SQLAlchemy ORM Models',
        'Relationships and Migrations with Alembic',
        'Query Optimization and N+1 Problem',
        'NoSQL with MongoDB and pymongo',
        'Redis for Caching and Sessions',
        'Database Connection Pooling',
      ],
    },
  ],
};

export const M19: RawModuleDef = {
  title: 'APIs, Microservices & Cloud',
  description: 'Building scalable APIs, microservices, message queues, and cloud deployment.',
  audienceLevel: 'professional',
  chapters: [
    {
      title: 'API Development',
      lessons: [
        'RESTful API Best Practices',
        'OpenAPI and Swagger Documentation',
        'API Versioning Strategies',
        'Rate Limiting and Throttling',
        'GraphQL with Strawberry',
        'gRPC with Python',
        'API Testing with httpx',
      ],
    },
    {
      title: 'Microservices',
      lessons: [
        'Microservices Architecture Principles',
        'Service Communication Patterns',
        'Message Queues: RabbitMQ and Celery',
        'Event Streaming with Kafka',
        'Service Discovery and Health Checks',
        'Circuit Breaker Pattern',
        'Docker for Python Applications',
        'Kubernetes Basics for Python Devs',
      ],
    },
  ],
};

export const M20: RawModuleDef = {
  title: 'DevOps, Packaging & Deployment',
  description: 'CI/CD, containerization, monitoring, and production operations.',
  audienceLevel: 'professional',
  chapters: [
    {
      title: 'CI/CD and Deployment',
      lessons: [
        'Git Workflows for Teams',
        'GitHub Actions for Python',
        'Docker Multi-Stage Builds',
        'Environment Configuration and Secrets',
        'Deploying to AWS, GCP, and Azure',
        'Serverless with AWS Lambda',
        'Infrastructure as Code with Terraform',
      ],
    },
    {
      title: 'Production Operations',
      lessons: [
        'Application Monitoring with Prometheus',
        'Structured Logging in Production',
        'Error Tracking with Sentry',
        'Health Checks and Graceful Shutdown',
        'Blue-Green and Canary Deployments',
        'Security Best Practices for Python Apps',
      ],
    },
  ],
};
