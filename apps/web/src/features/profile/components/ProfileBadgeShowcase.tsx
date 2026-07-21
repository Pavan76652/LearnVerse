import { Button, Text, cn } from '@learnverse/ui';
import type { BadgeItem } from '@learnverse/types';
import { Link } from 'react-router-dom';
import { BadgeCard } from '../../badge-engine';

export interface ProfileBadgeShowcaseProps {
  badges: BadgeItem[];
  className?: string;
  limit?: number;
}

export function ProfileBadgeShowcase({
  badges,
  className,
  limit = 4,
}: ProfileBadgeShowcaseProps) {
  const earned = badges.filter((b) => b.earned);
  const shown = [
    ...earned,
    ...badges.filter((b) => !b.earned),
  ].slice(0, limit);

  return (
    <section className={cn('space-y-3', className)}>
      <div className="flex items-end justify-between gap-3">
        <div>
          <Text className="font-semibold">Badges</Text>
          <Text size="sm" className="text-foreground-muted">
            {earned.length}/{badges.length} earned
          </Text>
        </div>
        <Button asChild size="sm" variant="ghost">
          <Link to="/achievements">View all</Link>
        </Button>
      </div>
      {shown.length === 0 ? (
        <Text size="sm" className="text-foreground-muted">
          Earn badges by completing lessons, quizzes, and streaks.
        </Text>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {shown.map((item, index) => (
            <BadgeCard key={item.id} item={item} index={index} />
          ))}
        </div>
      )}
    </section>
  );
}
