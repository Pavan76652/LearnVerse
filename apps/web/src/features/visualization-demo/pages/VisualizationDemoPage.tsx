import { useMemo, useState } from 'react';
import { Container, Heading, Input, Text } from '@learnverse/ui';
import {
  VisualizationRenderer,
  getDemoData,
  visualizationCatalog,
  type VisualizationKind,
} from '@learnverse/visualization';

export function VisualizationDemoPage() {
  const [selected, setSelected] = useState<VisualizationKind>('flowchart');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return visualizationCatalog;
    return visualizationCatalog.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.kind.includes(q) ||
        item.tags?.some((tag) => tag.includes(q)),
    );
  }, [search]);

  const meta = visualizationCatalog.find((item) => item.kind === selected);

  return (
    <Container className="space-y-6 py-8">
      <div>
        <Heading level={1}>Learning Visualization Engine</Heading>
        <Text size="body" className="text-foreground-muted">
          Reusable, theme-aware, lazy-loaded visualizers with sample demo data. No lesson content — engine only.
        </Text>
      </div>

      <Input
        label="Search visualizations"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="e.g. sorting, graph, transformer"
      />

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <nav aria-label="Visualization catalog" className="space-y-1">
          {filtered.map((item) => (
            <button
              key={item.kind}
              type="button"
              onClick={() => setSelected(item.kind)}
              className={`w-full rounded-lg border px-3 py-2 text-left text-sm transition-colors lv-focus-ring ${
                selected === item.kind
                  ? 'border-primary bg-primary/10 text-foreground'
                  : 'border-border bg-background hover:bg-background-subtle'
              }`}
              aria-current={selected === item.kind ? 'true' : undefined}
            >
              <span className="font-medium">{item.title}</span>
              <span className="mt-0.5 block text-xs text-foreground-muted">{item.description}</span>
            </button>
          ))}
        </nav>

        <section aria-labelledby="viz-preview-title" className="min-w-0 space-y-3">
          <div>
            <Heading level={2} id="viz-preview-title">
              {meta?.title ?? selected}
            </Heading>
            {meta?.tags ? (
              <p className="text-xs text-foreground-muted">Tags: {meta.tags.join(', ')}</p>
            ) : null}
          </div>
          <VisualizationRenderer
            key={selected}
            kind={selected}
            data={getDemoData(selected)}
            title={meta?.title}
            description={meta?.description}
            height={440}
          />
        </section>
      </div>
    </Container>
  );
}
