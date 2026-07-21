import { Container, Heading, Text } from '@learnverse/ui';
import { useMemo } from 'react';
import { AiLearningDashboardBoard } from '../components/AiLearningDashboardBoard';
import { getStubAiLearningDashboard } from '../data/stub-dashboard';

/**
 * AI Learning Dashboard — calm V1 insights layout.
 * Stub data only (no backend AI).
 */
export function AiLearningDashboardPage() {
  const data = useMemo(() => getStubAiLearningDashboard(), []);

  return (
    <Container className="space-y-8 py-8">
      <header className="max-w-2xl space-y-2">
        <Heading level={1} className="tracking-tight">
          AI insights
        </Heading>
        <Text className="text-foreground-muted">
          Strengths, gaps, trends, and advice for your learning path.
        </Text>
      </header>

      <AiLearningDashboardBoard data={data} />
    </Container>
  );
}
