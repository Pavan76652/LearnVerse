import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import {
  AchievementBadge,
  AiMentorIllustration,
  AiSparkle,
  CelebrationIllustration,
  CodingIllustration,
  EmptyBoxIllustration,
  ICON_GROUPS,
  LazyImage,
  LearningIllustration,
  LevelBadge,
  LoadingOrbit,
  resolveIcon,
  StreakBadge,
  StreakFlame,
  SuccessCheck,
  ThemedIcon,
  TrophyBounce,
  XpStar,
} from './index.js';

afterEach(cleanup);

describe('icon registry', () => {
  it('resolves semantic names in every group to renderable icons', () => {
    const names = [
      'category.web',
      'achievement.streak',
      'course.lesson',
      'ai.tutor',
      'programming.debug',
    ] as const;
    for (const name of names) {
      const Icon = resolveIcon(name);
      expect(Icon).toBeTruthy();
      const { container, unmount } = render(<Icon />);
      expect(container.querySelector('svg')).toBeTruthy();
      unmount();
    }
  });

  it('throws for unknown icons', () => {
    expect(() => resolveIcon('category.nope' as never)).toThrow(/Unknown icon/);
  });

  it('exposes all five groups', () => {
    expect(Object.keys(ICON_GROUPS)).toEqual(['category', 'achievement', 'course', 'ai', 'programming']);
  });
});

describe('ThemedIcon', () => {
  it('renders a labelled gradient tile', () => {
    render(<ThemedIcon name="ai.tutor" label="AI tutor" tone="violet" />);
    expect(screen.getByRole('img', { name: 'AI tutor' })).toBeTruthy();
  });

  it('is decorative without a label', () => {
    const { container } = render(<ThemedIcon name="course.quiz" />);
    expect(container.querySelector('[aria-hidden="true"]')).toBeTruthy();
    expect(screen.queryByRole('img')).toBeNull();
  });
});

describe('animated icons', () => {
  it('render as labelled images when named', () => {
    render(
      <>
        <SuccessCheck label="Completed" />
        <StreakFlame label="Streak" />
        <AiSparkle label="AI" />
        <XpStar label="XP" />
        <TrophyBounce label="Trophy" />
      </>,
    );
    for (const name of ['Completed', 'Streak', 'AI', 'XP', 'Trophy']) {
      expect(screen.getByRole('img', { name })).toBeTruthy();
    }
  });

  it('LoadingOrbit announces as status', () => {
    render(<LoadingOrbit />);
    expect(screen.getByRole('status', { name: 'Loading' })).toBeTruthy();
  });
});

describe('badges', () => {
  it('AchievementBadge exposes its label', () => {
    render(<AchievementBadge tier="gold" icon="🏆" label="Gold: First Steps" />);
    expect(screen.getByRole('img', { name: 'Gold: First Steps' })).toBeTruthy();
  });

  it('LevelBadge announces the level', () => {
    render(<LevelBadge level={7} />);
    expect(screen.getByRole('img', { name: 'Level 7' })).toBeTruthy();
  });

  it('StreakBadge announces the day count', () => {
    render(<StreakBadge days={12} />);
    expect(screen.getByRole('img', { name: '12 day streak' })).toBeTruthy();
  });
});

describe('illustrations', () => {
  it('render with accessible labels', () => {
    render(
      <>
        <LearningIllustration label="Learning" />
        <AiMentorIllustration label="Mentor" />
        <CodingIllustration label="Coding" />
        <CelebrationIllustration label="Celebration" />
        <EmptyBoxIllustration label="Empty" />
      </>,
    );
    for (const name of ['Learning', 'Mentor', 'Coding', 'Celebration', 'Empty']) {
      expect(screen.getByRole('img', { name })).toBeTruthy();
    }
  });
});

describe('LazyImage', () => {
  it('defers the image until near the viewport', () => {
    const { container } = render(<LazyImage src="/photo.jpg" alt="Photo" ratio="video" />);
    // IntersectionObserver stub never fires in jsdom, so no <img> yet.
    expect(container.querySelector('img')).toBeNull();
    expect(container.firstChild).toBeTruthy();
  });
});
