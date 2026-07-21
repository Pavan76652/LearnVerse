import type { ReactNode } from 'react';
import { Text } from '@learnverse/ui';
import { AlertCircle, BookMarked, ListChecks } from 'lucide-react';
import type { MasterLessonSummaryConfig } from '../types/master-lesson-document';

function SummaryList({
  title,
  icon,
  items,
  tone,
}: {
  title: string;
  icon: ReactNode;
  items: string[];
  tone: string;
}) {
  if (items.length === 0) return null;
  return (
    <div className={`rounded-2xl border p-4 ${tone}`}>
      <div className="mb-2.5 flex items-center gap-2">
        {icon}
        <Text size="caption" className="font-semibold uppercase tracking-wider text-foreground-muted">
          {title}
        </Text>
      </div>
      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-2">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-50" aria-hidden />
            <Text size="sm" className="text-foreground-secondary">
              {item}
            </Text>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Lesson summary — takeaways, mistakes, revision notes. */
export function SummarySection({ config }: { config: MasterLessonSummaryConfig }) {
  return (
    <div className="space-y-3">
      {config.title ? (
        <Text className="font-semibold tracking-tight text-foreground">{config.title}</Text>
      ) : null}
      <div className="grid gap-3 lg:grid-cols-3">
        <SummaryList
          title="Key takeaways"
          icon={<ListChecks className="h-4 w-4 text-emerald-600" aria-hidden />}
          items={config.takeaways}
          tone="border-emerald-500/20 bg-emerald-500/[0.05]"
        />
        <SummaryList
          title="Common mistakes"
          icon={<AlertCircle className="h-4 w-4 text-amber-600" aria-hidden />}
          items={config.commonMistakes ?? []}
          tone="border-amber-500/20 bg-amber-500/[0.05]"
        />
        <SummaryList
          title="Revision notes"
          icon={<BookMarked className="h-4 w-4 text-sky-600" aria-hidden />}
          items={config.revisionNotes ?? []}
          tone="border-sky-500/20 bg-sky-500/[0.05]"
        />
      </div>
    </div>
  );
}
