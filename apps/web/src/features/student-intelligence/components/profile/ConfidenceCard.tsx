import { Card, CardContent, ProgressBar, Text } from '@learnverse/ui';
import type { LearningConfidence } from '@learnverse/types';
import type { ReactNode } from 'react';

const LEVEL_LABELS: Record<LearningConfidence['level'], string> = {
  insufficient_data: 'Not enough data',
  developing: 'Developing',
  confident: 'Confident',
  high: 'High',
};

export interface ConfidenceCardProps {
  title: string;
  confidence: LearningConfidence;
  icon?: ReactNode;
}

/** Reusable, evidence-aware confidence metric. */
export function ConfidenceCard({ title, confidence, icon }: ConfidenceCardProps) {
  const hasData = confidence.level !== 'insufficient_data';

  return (
    <Card className="border-border/60 bg-background-subtle/30 shadow-none">
      <CardContent className="p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {icon}
            <Text size="sm" className="font-semibold text-foreground">
              {title}
            </Text>
          </div>
          <Text size="caption" className="font-semibold text-foreground-muted">
            {LEVEL_LABELS[confidence.level]}
          </Text>
        </div>
        {hasData ? (
          <>
            <ProgressBar
              value={confidence.score}
              label={`${title} score`}
              showValue
              className="mt-3"
            />
            <Text size="caption" className="mt-2 text-foreground-muted">
              {confidence.successRate}% observed accuracy · {confidence.sampleSize}{' '}
              {confidence.sampleSize === 1 ? 'attempt' : 'attempts'}
            </Text>
          </>
        ) : (
          <Text size="sm" className="mt-3 text-foreground-muted">
            Complete more activities to establish a reliable confidence score.
          </Text>
        )}
      </CardContent>
    </Card>
  );
}
