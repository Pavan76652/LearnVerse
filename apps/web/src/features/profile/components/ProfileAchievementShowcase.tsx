import { Button, Text, cn } from '@learnverse/ui';
import type { AchievementItem } from '@learnverse/types';
import { Link } from 'react-router-dom';
import { AchievementCard } from '../../achievement-engine';

export interface ProfileAchievementShowcaseProps {
  achievements: AchievementItem[];
  className?: string;
  limit?: number;
}

export function ProfileAchievementShowcase({
  achievements,
  className,
  limit = 4,
}: ProfileAchievementShowcaseProps) {
  const unlocked = achievements.filter((a) => a.unlocked);
  const shown = [
    ...unlocked,
    ...achievements.filter((a) => !a.unlocked),
  ].slice(0, limit);

  return (
    <section className={cn('space-y-3', className)}>
      <div className="flex items-end justify-between gap-3">
        <div>
          <Text className="font-semibold">Achievements</Text>
          <Text size="sm" className="text-foreground-muted">
            {unlocked.length}/{achievements.length} unlocked
          </Text>
        </div>
        <Button asChild size="sm" variant="ghost">
          <Link to="/achievements">View all</Link>
        </Button>
      </div>
      {shown.length === 0 ? (
        <Text size="sm" className="text-foreground-muted">
          Keep learning to unlock milestones and secret achievements.
        </Text>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {shown.map((item, index) => (
            <AchievementCard key={item.id} item={item} index={index} />
          ))}
        </div>
      )}
    </section>
  );
}
