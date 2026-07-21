import { Card, CardContent, CardHeader, CardTitle, Text } from '@learnverse/ui';
import type { AiRecommendationItem, LearningRecommendationItem } from '@learnverse/types';
import { Sparkles, BookOpen } from 'lucide-react';
import { RecommendationCard } from '../../ai-recommendations/components/RecommendationCard';

interface RecommendationsPanelProps {
  revisionSuggestions: LearningRecommendationItem[];
  aiRecommendations: LearningRecommendationItem[];
  onDismiss?: (id: string) => void;
}

function toCardItem(item: LearningRecommendationItem): AiRecommendationItem {
  return {
    type: item.type as AiRecommendationItem['type'],
    title: item.title,
    description: item.description,
    priority: item.priority,
    metadata: { ...item.metadata, id: item.id },
  };
}

export function RecommendationsPanel({
  revisionSuggestions,
  aiRecommendations,
  onDismiss,
}: RecommendationsPanelProps) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" />
            Revision suggestions
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {revisionSuggestions.length === 0 ? (
            <Text size="sm" className="text-foreground-muted">
              You're doing great — no revision needed right now.
            </Text>
          ) : (
            revisionSuggestions.map((item) => (
              <RecommendationCard
                key={item.id}
                item={toCardItem(item)}
                onDismiss={onDismiss}
              />
            ))
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-warning" />
            Personalized recommendations
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {aiRecommendations.length === 0 ? (
            <Text size="sm" className="text-foreground-muted">
              Complete more lessons to unlock personalized insights.
            </Text>
          ) : (
            aiRecommendations.map((item) => (
              <RecommendationCard
                key={item.id}
                item={toCardItem(item)}
                onDismiss={onDismiss}
              />
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}

interface BadgesAchievementsPanelProps {
  badges: Array<{ id: string; title: string; tier: string; earnedAt: string }>;
  achievements: Array<{ id: string; title: string; unlockedAt: string }>;
}

export function BadgesAchievementsPanel({ badges, achievements }: BadgesAchievementsPanelProps) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Recent badges</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {badges.length === 0 ? (
            <Text size="sm" className="text-foreground-muted">
              Level up to earn badges.
            </Text>
          ) : (
            badges.map((badge) => (
              <div key={badge.id} className="flex items-center justify-between rounded-lv border p-3">
                <div>
                  <Text className="font-medium">{badge.title}</Text>
                  <Text size="sm" className="capitalize text-foreground-muted">
                    {badge.tier} tier
                  </Text>
                </div>
                <Text size="sm" className="text-foreground-muted">
                  {new Date(badge.earnedAt).toLocaleDateString()}
                </Text>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent achievements</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {achievements.length === 0 ? (
            <Text size="sm" className="text-foreground-muted">
              Complete milestones to unlock achievements.
            </Text>
          ) : (
            achievements.map((item) => (
              <div key={item.id} className="flex items-center justify-between rounded-lv border p-3">
                <Text className="font-medium">{item.title}</Text>
                <Text size="sm" className="text-foreground-muted">
                  {new Date(item.unlockedAt).toLocaleDateString()}
                </Text>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
