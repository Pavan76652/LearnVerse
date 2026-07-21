import type { ContentBlockRecord } from '@learnverse/content-engine';
import { cn } from '@learnverse/utils';
import { AlertTriangle, CheckCircle2, Info, Lightbulb, OctagonAlert } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { BlockShell } from '../components/BlockShell';
import { RichMarkdown } from '../components/RichMarkdown';

/**
 * Callout / Tip / Warning boxes — tone-coloured reading asides.
 * Left accent + tinted surface + icon, with body text on the shared
 * `.prose-lv` reading system so the typography matches the lesson text.
 */
const VARIANTS: Record<
  'info' | 'success' | 'warning' | 'danger' | 'neutral',
  { wrap: string; icon: string; Icon: LucideIcon }
> = {
  info: { wrap: 'border-info bg-info-subtle', icon: 'text-info', Icon: Info },
  success: { wrap: 'border-success bg-success-subtle', icon: 'text-success', Icon: CheckCircle2 },
  warning: { wrap: 'border-warning bg-warning-subtle', icon: 'text-warning', Icon: AlertTriangle },
  danger: { wrap: 'border-error bg-error-subtle', icon: 'text-error', Icon: OctagonAlert },
  neutral: { wrap: 'border-border-strong bg-background-subtle', icon: 'text-foreground-secondary', Icon: Info },
};

function CalloutLikeBlock({
  block,
  type,
  defaultTitle,
}: {
  block: ContentBlockRecord<'callout' | 'tip' | 'warning'>;
  type: 'callout' | 'tip' | 'warning';
  defaultTitle: string;
}) {
  const payload = block.payload as { title?: string | null; markdown: string; variant?: string };
  const variantKey =
    type === 'callout' ? (payload.variant ?? 'info') : type === 'tip' ? 'success' : 'warning';
  const variant = VARIANTS[variantKey as keyof typeof VARIANTS] ?? VARIANTS.info;
  const title = payload.title ?? defaultTitle;
  const TipIcon = type === 'tip' ? Lightbulb : variant.Icon;

  return (
    <aside
      className={cn('rounded-lv-md rounded-l-none border-l-4 p-4 md:p-5', variant.wrap)}
      data-block-type={type}
      aria-label={title}
    >
      <p className="mb-2 flex items-center gap-2 font-semibold leading-snug text-foreground">
        <TipIcon className={cn('h-[18px] w-[18px] shrink-0', variant.icon)} aria-hidden />
        {title}
      </p>
      <RichMarkdown content={payload.markdown} className="text-[0.9375rem] [&_p]:mb-[0.875em]" />
    </aside>
  );
}

export function CalloutBlock({ block }: { block: ContentBlockRecord<'callout'> }) {
  return (
    <BlockShell type="callout" status={block.status} noPadding>
      <CalloutLikeBlock block={block} type="callout" defaultTitle="Note" />
    </BlockShell>
  );
}

export function TipBlock({ block }: { block: ContentBlockRecord<'tip'> }) {
  return (
    <BlockShell type="tip" status={block.status} noPadding>
      <CalloutLikeBlock block={block} type="tip" defaultTitle="Tip" />
    </BlockShell>
  );
}

export function WarningBlock({ block }: { block: ContentBlockRecord<'warning'> }) {
  return (
    <BlockShell type="warning" status={block.status} noPadding>
      <CalloutLikeBlock block={block} type="warning" defaultTitle="Warning" />
    </BlockShell>
  );
}
