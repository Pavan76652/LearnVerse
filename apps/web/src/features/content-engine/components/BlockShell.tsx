import type { ReactNode } from 'react';
import type { ContentBlockStatus, ContentBlockType } from '@learnverse/content-engine';
import { getBlockDefinition } from '@learnverse/content-engine';
import { Badge, Card, CardContent, CardHeader, CardTitle } from '@learnverse/ui';
import { cn } from '@learnverse/utils';

export interface BlockShellProps {
  type: ContentBlockType;
  title?: string;
  status?: ContentBlockStatus;
  children: ReactNode;
  className?: string;
  noPadding?: boolean;
}

export function BlockShell({ type, title, status, children, className, noPadding }: BlockShellProps) {
  const def = getBlockDefinition(type);

  return (
    <Card
      className={cn(
        'content-block overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:border-border hover:shadow-md',
        className,
      )}
      data-block-type={type}
      data-block-status={status}
    >
      {(title || status === 'draft') && (
        <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
          {title ? <CardTitle className="text-h4">{title}</CardTitle> : <span />}
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="hidden text-xs sm:inline-flex">
              {def.label}
            </Badge>
            {status === 'draft' ? <Badge variant="warning">Draft</Badge> : null}
          </div>
        </CardHeader>
      )}
      <CardContent className={noPadding ? 'p-0' : undefined}>{children}</CardContent>
    </Card>
  );
}
