import type { VisualizationDataMap, VisualizationKind, VisualizationMeta } from '../types/index.js';

export const visualizationCatalog: VisualizationMeta[] = [
  { kind: 'flowchart', title: 'Flowchart', description: 'Mermaid-based process flowcharts', tags: ['diagram', 'mermaid'] },
  { kind: 'mind-map', title: 'Mind Map', description: 'Radial concept maps with React Flow', tags: ['diagram', 'react-flow'] },
  { kind: 'timeline', title: 'Timeline', description: 'Animated chronological events', tags: ['animation'] },
  { kind: 'process-diagram', title: 'Process Diagram', description: 'Step-by-step process flows', tags: ['diagram', 'react-flow'] },
  { kind: 'code-execution', title: 'Code Execution', description: 'Line-by-line execution visualizer', tags: ['code'] },
  { kind: 'variable-state', title: 'Variable State', description: 'Stack frame variable inspection', tags: ['code', 'debug'] },
  { kind: 'array', title: 'Array Visualizer', description: 'Indexed array with pointers', tags: ['dsa'] },
  { kind: 'stack', title: 'Stack Visualizer', description: 'LIFO stack operations', tags: ['dsa'] },
  { kind: 'queue', title: 'Queue Visualizer', description: 'FIFO queue operations', tags: ['dsa'] },
  { kind: 'linked-list', title: 'Linked List', description: 'Node chain visualization', tags: ['dsa'] },
  { kind: 'tree', title: 'Tree', description: 'Hierarchical tree layout (D3)', tags: ['dsa', 'd3'] },
  { kind: 'graph', title: 'Graph', description: 'Force-directed graph (D3)', tags: ['dsa', 'd3'] },
  { kind: 'sorting', title: 'Sorting Animation', description: 'Step-through sorting algorithms', tags: ['algorithm', 'animation'] },
  { kind: 'searching', title: 'Searching Animation', description: 'Linear and binary search steps', tags: ['algorithm', 'animation'] },
  { kind: 'sql-query', title: 'SQL Query Execution', description: 'Query plan and result animation', tags: ['database'] },
  { kind: 'database-relationship', title: 'Database Relationships', description: 'ER diagram viewer', tags: ['database', 'react-flow'] },
  { kind: 'api-flow', title: 'API Flow', description: 'Request/response sequence diagram', tags: ['web', 'api'] },
  { kind: 'http-lifecycle', title: 'HTTP Lifecycle', description: 'Browser-to-server request lifecycle', tags: ['web'] },
  { kind: 'react-component-tree', title: 'React Component Tree', description: 'Component hierarchy tree', tags: ['react'] },
  { kind: 'python-memory', title: 'Python Memory', description: 'Stack vs heap memory model', tags: ['python'] },
  { kind: 'python-code-trace', title: 'Python Code Trace', description: 'Animated step-by-step Python execution', tags: ['python', 'code', 'animation'] },
  { kind: 'ml-pipeline', title: 'ML Pipeline', description: 'Machine learning workflow stages', tags: ['ml', 'react-flow'] },
  { kind: 'neural-network', title: 'Neural Network', description: 'Feed-forward network layers', tags: ['ml', 'svg'] },
  { kind: 'cnn', title: 'CNN Visualizer', description: 'Convolutional network architecture', tags: ['ml', 'deep-learning'] },
  { kind: 'rnn-lstm', title: 'RNN / LSTM', description: 'Recurrent cell sequence processing', tags: ['ml', 'deep-learning'] },
  { kind: 'transformer-attention', title: 'Transformer Attention', description: 'Attention weight heatmap', tags: ['nlp', 'd3'] },
  { kind: 'nlp-tokenization', title: 'NLP Tokenization', description: 'Text to token breakdown', tags: ['nlp'] },
  { kind: 'rag-pipeline', title: 'RAG Pipeline', description: 'Retrieval-augmented generation flow', tags: ['ai', 'react-flow'] },
  { kind: 'ai-agent-workflow', title: 'AI Agent Workflow', description: 'Agent, tools, and memory orchestration', tags: ['ai', 'react-flow'] },
];

export const demoData: { [K in VisualizationKind]: VisualizationDataMap[K] } = {
  flowchart: {
    mermaid: `flowchart TD
    A[Start Learning] --> B{Understand Concept?}
    B -->|Yes| C[Practice Problems]
    B -->|No| D[Review Materials]
    D --> B
    C --> E[Complete Lesson]`,
  },
  'mind-map': {
    nodes: [
      { id: 'root', label: 'Machine Learning' },
      { id: 'sup', label: 'Supervised' },
      { id: 'unsup', label: 'Unsupervised' },
      { id: 'rl', label: 'Reinforcement' },
      { id: 'cls', label: 'Classification' },
      { id: 'reg', label: 'Regression' },
    ],
    edges: [
      { id: 'e1', source: 'root', target: 'sup' },
      { id: 'e2', source: 'root', target: 'unsup' },
      { id: 'e3', source: 'root', target: 'rl' },
      { id: 'e4', source: 'sup', target: 'cls' },
      { id: 'e5', source: 'sup', target: 'reg' },
    ],
  },
  timeline: {
    events: [
      { id: '1', label: 'HTTP Request Sent', date: 'T+0ms', description: 'Browser initiates GET request' },
      { id: '2', label: 'DNS Resolved', date: 'T+12ms', description: 'Domain mapped to IP' },
      { id: '3', label: 'TLS Handshake', date: 'T+45ms', description: 'Secure channel established' },
      { id: '4', label: 'Response Received', date: 'T+120ms', description: 'HTML document delivered' },
    ],
  },
  'process-diagram': {
    nodes: [
      { id: 'input', label: 'User Input', type: 'input' },
      { id: 'validate', label: 'Validate', type: 'process' },
      { id: 'decision', label: 'Valid?', type: 'decision' },
      { id: 'save', label: 'Save to DB', type: 'process' },
      { id: 'error', label: 'Show Error', type: 'output' },
    ],
    edges: [
      { id: 'e1', source: 'input', target: 'validate' },
      { id: 'e2', source: 'validate', target: 'decision' },
      { id: 'e3', source: 'decision', target: 'save', label: 'yes' },
      { id: 'e4', source: 'decision', target: 'error', label: 'no' },
    ],
  },
  'code-execution': {
    language: 'python',
    source: 'total = 0\nfor i in range(3):\n    total += i\nprint(total)',
    steps: [
      { line: 1, variables: { total: 0 } },
      { line: 2, variables: { total: 0, i: 0 } },
      { line: 3, variables: { total: 0, i: 0 } },
      { line: 2, variables: { total: 0, i: 1 } },
      { line: 3, variables: { total: 1, i: 1 } },
      { line: 4, stdout: '3', variables: { total: 3 } },
    ],
  },
  'variable-state': {
    frames: [
      { name: 'main()', variables: [{ name: 'x', type: 'int', value: '5' }, { name: 'y', type: 'int', value: '10' }] },
      { name: 'add(x, y)', variables: [{ name: 'a', type: 'int', value: '5' }, { name: 'b', type: 'int', value: '10' }, { name: 'result', type: 'int', value: '15' }] },
    ],
  },
  array: { values: [4, 1, 7, 3, 9, 2], highlights: [2, 4], pointers: [{ index: 2, label: 'i' }, { index: 4, label: 'j' }] },
  stack: { items: ['main()', 'render()', 'handleClick()', 'validate()'] },
  queue: { items: ['Task A', 'Task B', 'Task C', 'Task D'], enqueueIndex: 3, dequeueIndex: 0 },
  'linked-list': {
    headId: 'n1',
    nodes: [
      { id: 'n1', value: 10, next: 'n2' },
      { id: 'n2', value: 20, next: 'n3' },
      { id: 'n3', value: 30, next: 'n4' },
      { id: 'n4', value: 40 },
    ],
    highlights: ['n2'],
  },
  tree: {
    root: {
      id: 'root',
      label: 'Course',
      children: [
        { id: 'm1', label: 'Module 1', children: [{ id: 'l1', label: 'Lesson 1' }, { id: 'l2', label: 'Lesson 2' }] },
        { id: 'm2', label: 'Module 2', children: [{ id: 'l3', label: 'Lesson 3' }] },
      ],
    },
  },
  graph: {
    nodes: [
      { id: 'a', label: 'API' },
      { id: 'b', label: 'Auth' },
      { id: 'c', label: 'DB' },
      { id: 'd', label: 'Cache' },
    ],
    links: [
      { source: 'a', target: 'b' },
      { source: 'a', target: 'c' },
      { source: 'a', target: 'd' },
      { source: 'b', target: 'c' },
    ],
  },
  sorting: {
    algorithm: 'bubble',
    values: [5, 1, 4, 2, 8],
    frames: [
      { values: [5, 1, 4, 2, 8], comparing: [0, 1] },
      { values: [1, 5, 4, 2, 8], comparing: [1, 2] },
      { values: [1, 4, 5, 2, 8], comparing: [2, 3] },
      { values: [1, 4, 2, 5, 8], sorted: [3, 4] },
      { values: [1, 2, 4, 5, 8], sorted: [0, 1, 2, 3, 4] },
    ],
  },
  searching: {
    algorithm: 'binary',
    values: [1, 3, 5, 7, 9, 11, 13],
    target: 7,
    frames: [
      { index: 3, range: [0, 6] },
      { index: 3, found: true },
    ],
  },
  'sql-query': {
    query: 'SELECT users.name, orders.total FROM users JOIN orders ON users.id = orders.user_id',
    tables: [
      { name: 'users', columns: ['id', 'name'], rows: [['1', 'Alice'], ['2', 'Bob']] },
      { name: 'orders', columns: ['id', 'user_id', 'total'], rows: [['101', '1', '49.99'], ['102', '2', '19.50']] },
    ],
    steps: [
      { description: 'Scan users table', highlightTable: 'users' },
      { description: 'Scan orders table', highlightTable: 'orders' },
      { description: 'Join on user_id', highlightTable: 'orders' },
      { description: 'Project name and total', result: [['Alice', '49.99'], ['Bob', '19.50']] },
    ],
  },
  'database-relationship': {
    tables: [
      { id: 'users', name: 'users', columns: ['id PK', 'email', 'name'] },
      { id: 'orders', name: 'orders', columns: ['id PK', 'user_id FK', 'total'] },
      { id: 'products', name: 'products', columns: ['id PK', 'title', 'price'] },
    ],
    relationships: [
      { id: 'r1', from: 'users', to: 'orders', type: '1:N', label: 'places' },
      { id: 'r2', from: 'products', to: 'orders', type: 'N:M', label: 'included in' },
    ],
  },
  'api-flow': {
    nodes: [
      { id: 'client', label: 'Client' },
      { id: 'api', label: 'API Gateway' },
      { id: 'auth', label: 'Auth Service' },
      { id: 'db', label: 'Database' },
    ],
    edges: [
      { id: 'e1', source: 'client', target: 'api', label: 'POST /login' },
      { id: 'e2', source: 'api', target: 'auth' },
      { id: 'e3', source: 'auth', target: 'db' },
      { id: 'e4', source: 'api', target: 'client', label: '200 + JWT' },
    ],
    request: { method: 'POST', path: '/api/v1/auth/login', body: '{"email":"..."}' },
    response: { status: 200, body: '{"accessToken":"..."}' },
  },
  'http-lifecycle': {
    steps: [
      { id: '1', label: 'DNS Lookup', description: 'Resolve hostname to IP address' },
      { id: '2', label: 'TCP Connection', description: 'Establish connection to server' },
      { id: '3', label: 'TLS Handshake', description: 'Negotiate encryption' },
      { id: '4', label: 'HTTP Request', description: 'Send method, headers, body' },
      { id: '5', label: 'Server Processing', description: 'Route, authenticate, query data' },
      { id: '6', label: 'HTTP Response', description: 'Status, headers, payload returned' },
    ],
  },
  'react-component-tree': {
    root: {
      id: 'app',
      label: '<App>',
      children: [
        {
          id: 'layout',
          label: '<Layout>',
          children: [
            { id: 'nav', label: '<Navbar>' },
            { id: 'page', label: '<LessonPage>', children: [{ id: 'engine', label: '<LessonEngineRenderer>' }] },
          ],
        },
      ],
    },
  },
  'python-memory': {
    stack: [
      { name: 'x', type: 'int', value: '42' },
      { name: 'items', type: 'ref', value: '→ list@0x1a2b' },
      { name: 'greet()', type: 'frame', value: 'active' },
    ],
    heap: [
      { id: 'list@0x1a2b', type: 'list', value: '[1, 2, 3]', refs: ['items'] },
      { id: 'str@0x3c4d', type: 'str', value: '"Hello"', refs: [] },
    ],
  },
  'python-code-trace': {
    language: 'python',
    source: `def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)

result = factorial(3)
print(result)`,
    steps: [
      {
        stepIndex: 0,
        line: 1,
        event: 'line',
        description: 'Define factorial function',
        stdout: '',
        stderr: '',
        variables: [],
        stack: [{ name: '<module>', line: 1, filename: '<user_code>', variables: [] }],
        heap: [],
        objects: [],
        callStack: ['<module>'],
        executionFlow: '<module> -> L1',
        functionCalls: [],
        loopInfo: null,
        exception: null,
        lists: [],
        dictionaries: [],
        isRecursion: false,
        recursionDepth: 1,
      },
      {
        stepIndex: 1,
        line: 6,
        event: 'call',
        description: 'Call factorial(3)',
        stdout: '',
        stderr: '',
        variables: [{ name: 'n', type: 'int', value: '3', repr: '3', objectId: null }],
        stack: [
          { name: '<module>', line: 6, filename: '<user_code>', variables: [] },
          { name: 'factorial', line: 2, filename: '<user_code>', variables: [{ name: 'n', type: 'int', value: '3', repr: '3', objectId: null }] },
        ],
        heap: [],
        objects: [],
        callStack: ['<module>', 'factorial'],
        executionFlow: '<module> -> factorial -> L6',
        functionCalls: ['factorial'],
        loopInfo: null,
        exception: null,
        lists: [],
        dictionaries: [],
        isRecursion: false,
        recursionDepth: 1,
      },
      {
        stepIndex: 2,
        line: 7,
        event: 'line',
        description: 'Print result',
        stdout: '6\n',
        stderr: '',
        variables: [{ name: 'result', type: 'int', value: '6', repr: '6', objectId: null }],
        stack: [{ name: '<module>', line: 7, filename: '<user_code>', variables: [{ name: 'result', type: 'int', value: '6', repr: '6', objectId: null }] }],
        heap: [],
        objects: [],
        callStack: ['<module>'],
        executionFlow: '<module> -> L7',
        functionCalls: [],
        loopInfo: null,
        exception: null,
        lists: [],
        dictionaries: [],
        isRecursion: false,
        recursionDepth: 1,
      },
    ],
  },
  'ml-pipeline': {
    nodes: [
      { id: 'data', label: 'Raw Data' },
      { id: 'prep', label: 'Preprocessing' },
      { id: 'train', label: 'Model Training' },
      { id: 'eval', label: 'Evaluation' },
      { id: 'deploy', label: 'Deployment' },
    ],
    edges: [
      { id: 'e1', source: 'data', target: 'prep' },
      { id: 'e2', source: 'prep', target: 'train' },
      { id: 'e3', source: 'train', target: 'eval' },
      { id: 'e4', source: 'eval', target: 'deploy' },
    ],
  },
  'neural-network': {
    layers: [
      { id: 'input', neurons: 4, label: 'Input' },
      { id: 'hidden1', neurons: 6, label: 'Hidden' },
      { id: 'hidden2', neurons: 6, label: 'Hidden' },
      { id: 'output', neurons: 3, label: 'Output' },
    ],
  },
  cnn: {
    layers: [
      { id: 'input', type: 'input', label: 'Input', size: '224×224×3' },
      { id: 'conv1', type: 'conv', label: 'Conv2D', size: '222×222×32' },
      { id: 'pool1', type: 'pool', label: 'MaxPool', size: '111×111×32' },
      { id: 'conv2', type: 'conv', label: 'Conv2D', size: '109×109×64' },
      { id: 'fc', type: 'fc', label: 'Dense', size: '128' },
      { id: 'out', type: 'output', label: 'Softmax', size: '10' },
    ],
  },
  'rnn-lstm': {
    cells: [
      { id: 'c1', label: 'LSTM Cell', gates: ['forget', 'input', 'output'] },
      { id: 'c2', label: 'LSTM Cell', gates: ['forget', 'input', 'output'] },
      { id: 'c3', label: 'LSTM Cell', gates: ['forget', 'input', 'output'] },
    ],
    sequence: ['The', 'cat', 'sat', 'on', 'the', 'mat'],
  },
  'transformer-attention': {
    tokens: ['The', 'cat', 'sat'],
    weights: [
      [0.6, 0.25, 0.15],
      [0.2, 0.65, 0.15],
      [0.15, 0.35, 0.5],
    ],
  },
  'nlp-tokenization': {
    text: 'Learning visualization engines improve comprehension.',
    tokens: [
      { text: 'Learning', type: 'word' },
      { text: 'visual', type: 'subword' },
      { text: 'ization', type: 'subword' },
      { text: 'engines', type: 'word' },
      { text: '[SEP]', type: 'special' },
    ],
  },
  'rag-pipeline': {
    nodes: [
      { id: 'query', label: 'User Query' },
      { id: 'embed', label: 'Embed Query' },
      { id: 'retrieve', label: 'Vector Retrieval' },
      { id: 'context', label: 'Augment Context' },
      { id: 'llm', label: 'LLM Generation' },
      { id: 'answer', label: 'Final Answer' },
    ],
    edges: [
      { id: 'e1', source: 'query', target: 'embed' },
      { id: 'e2', source: 'embed', target: 'retrieve' },
      { id: 'e3', source: 'retrieve', target: 'context' },
      { id: 'e4', source: 'context', target: 'llm' },
      { id: 'e5', source: 'llm', target: 'answer' },
    ],
  },
  'ai-agent-workflow': {
    nodes: [
      { id: 'user', label: 'User', role: 'user' },
      { id: 'agent', label: 'Planner Agent', role: 'agent' },
      { id: 'search', label: 'Search Tool', role: 'tool' },
      { id: 'memory', label: 'Memory Store', role: 'memory' },
      { id: 'coder', label: 'Code Tool', role: 'tool' },
    ],
    edges: [
      { id: 'e1', source: 'user', target: 'agent' },
      { id: 'e2', source: 'agent', target: 'search' },
      { id: 'e3', source: 'agent', target: 'memory' },
      { id: 'e4', source: 'agent', target: 'coder' },
      { id: 'e5', source: 'search', target: 'agent' },
    ],
  },
};

export function getDemoData<K extends VisualizationKind>(kind: K): VisualizationDataMap[K] {
  return demoData[kind];
}
