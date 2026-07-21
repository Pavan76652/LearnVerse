# @learnverse/visualization

Production-grade **Learning Visualization Engine** for Learnverse lessons.

## Features

- **28 reusable visualizers** — flowcharts, mind maps, D3 trees/graphs, DSA structures, sorting/searching animations, SQL/DB diagrams, API/HTTP flows, ML/AI/NLP pipelines, and more
- **Theme-aware** — reads `data-theme` for light/dark mode
- **Accessible** — ARIA labels, keyboard-friendly playback controls, semantic markup
- **Lazy-loaded** — each visualizer is code-split via `React.lazy`
- **Extensible** — add new kinds via types + component + registry entry

## Tech Stack

| Library | Used for |
|---------|----------|
| [@xyflow/react](https://reactflow.dev/) | Mind maps, process diagrams, API/ML/RAG flows, ER diagrams |
| [Mermaid](https://mermaid.js.org/) | Flowcharts |
| [Framer Motion](https://www.framer.com/motion/) | Timelines, sorting/searching, CNN/RNN animations |
| [D3](https://d3js.org/) | Trees, force graphs, attention heatmaps |
| SVG / Canvas | Arrays, stacks, queues, linked lists, neural networks |

## Quick Start

```tsx
import { VisualizationRenderer, getDemoData } from '@learnverse/visualization';

export function Example() {
  return (
    <VisualizationRenderer
      kind="sorting"
      data={getDemoData('sorting')}
      title="Bubble Sort Demo"
    />
  );
}
```

## Visualization Kinds

| Kind | Component |
|------|-----------|
| `flowchart` | Mermaid flowchart |
| `mind-map` | React Flow mind map |
| `timeline` | Animated timeline |
| `process-diagram` | React Flow process |
| `code-execution` | Step-through code runner |
| `variable-state` | Stack frame variables |
| `array` | Bar array with pointers |
| `stack` | LIFO stack |
| `queue` | FIFO queue |
| `linked-list` | Node chain |
| `tree` | D3 tree layout |
| `graph` | D3 force graph |
| `sorting` | Sorting animation |
| `searching` | Search animation |
| `sql-query` | SQL execution steps |
| `database-relationship` | ER diagram |
| `api-flow` | API request/response |
| `http-lifecycle` | HTTP lifecycle steps |
| `react-component-tree` | Component hierarchy |
| `python-memory` | Stack vs heap |
| `ml-pipeline` | ML workflow |
| `neural-network` | Feed-forward network |
| `cnn` | CNN layers |
| `rnn-lstm` | RNN/LSTM cells |
| `transformer-attention` | Attention heatmap |
| `nlp-tokenization` | Token breakdown |
| `rag-pipeline` | RAG flow |
| `ai-agent-workflow` | Agent orchestration |

## Demo Data

```ts
import { demoData, visualizationCatalog, getDemoData } from '@learnverse/visualization';

// All catalog metadata
visualizationCatalog.forEach((v) => console.log(v.title));

// Sample data for any kind
const data = getDemoData('graph');
```

## Extending

1. Add kind + data interface to `src/types/index.ts`
2. Implement component under `src/components/`
3. Register in `src/registry/lazy-visualizers.ts`
4. Add demo data to `src/demo/sample-data.ts`
5. Export from `src/index.ts`

## Integration with Lesson Engine

Use `VisualizationRenderer` inside `InteractiveDiagramBlock` by passing `contentJson`:

```json
{ "kind": "sorting", "data": { ... } }
```

Or import a specific visualizer directly for tree-shaking.
