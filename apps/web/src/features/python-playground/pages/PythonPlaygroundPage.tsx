import { Link } from 'react-router-dom';
import { PlaygroundLayout, PageHeader } from '../../../layouts';
import { PythonPlaygroundIDE } from '../components/PythonPlaygroundIDE';

export function PythonPlaygroundPage() {
  return (
    <PlaygroundLayout
      header={
        <PageHeader
          title="Python Playground"
          description="Write Python, run it in a sandbox, step through execution with the debugger, visualize memory, and get AI explanations, debugging help, and optimization tips."
          actions={
            <Link to="/playground" className="text-sm text-primary hover:underline">
              Multi-language playground →
            </Link>
          }
        />
      }
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          'Run & debug Python code',
          'Step-by-step execution',
          'Variable inspector & output console',
          'AI explain · debug · optimize',
        ].map((feature) => (
          <div key={feature} className="rounded-lv border border-border bg-surface px-3 py-2 text-sm text-foreground-muted">
            {feature}
          </div>
        ))}
      </div>

      <PythonPlaygroundIDE />
    </PlaygroundLayout>
  );
}
