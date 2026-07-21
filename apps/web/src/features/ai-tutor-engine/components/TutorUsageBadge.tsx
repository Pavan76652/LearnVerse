import { Badge } from '@learnverse/ui';
import { useTutorUsage } from '../hooks/use-ai-tutor';

export function TutorUsageBadge() {
  const { data, isLoading } = useTutorUsage();

  if (isLoading || !data) {
    return <Badge variant="secondary">AI usage</Badge>;
  }

  const pct = Math.min(100, Math.round((data.dailyTokensUsed / data.dailyTokenLimit) * 100));

  return (
    <Badge variant={pct >= 90 ? 'error' : 'secondary'} title="Daily AI token usage">
      {data.dailyTokensUsed.toLocaleString()} / {data.dailyTokenLimit.toLocaleString()} tokens
    </Badge>
  );
}
