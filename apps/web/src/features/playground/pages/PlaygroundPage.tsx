import { Link } from 'react-router-dom';
import { PlaygroundLayout, PageHeader } from '../../../layouts';
import { PlaygroundIDE } from '../components/PlaygroundIDE';

export function PlaygroundPage() {
  return (
    <PlaygroundLayout
      header={
        <PageHeader
          title="Interactive Playground"
          description="Write and run HTML, CSS, JavaScript, TypeScript, Python, and SQL with live preview and console output."
          actions={
            <Link to="/playground/python" className="text-sm text-primary hover:underline">
              Dedicated Python Playground →
            </Link>
          }
        />
      }
    >
      <PlaygroundIDE />
    </PlaygroundLayout>
  );
}
