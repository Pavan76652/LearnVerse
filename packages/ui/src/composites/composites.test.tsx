import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CodeBlock } from '../components/code-block.js';
import { EmptyState } from '../components/empty-state.js';
import { Skeleton } from '../components/skeleton.js';
import {
  AchievementCard,
  AiChatBubble,
  AnimatedButton,
  FeatureCard,
  FlowchartCard,
  GlassCard,
  HeroSection,
  ImageCard,
  InfoCard,
  NotesCard,
  PlaygroundContainer,
  ProgressCard,
  QuizCard,
  SectionHeader,
  StatisticsCard,
  StoryCard,
  TimelineCard,
} from './index.js';

afterEach(cleanup);

describe('HeroSection', () => {
  it('renders copy, actions, and media', () => {
    render(
      <HeroSection
        eyebrow="New"
        title="Learn Python"
        description="Interactive lessons"
        actions={<button>Start</button>}
        media={<svg data-testid="hero-media" />}
      />,
    );
    expect(screen.getByRole('heading', { name: 'Learn Python' })).toBeTruthy();
    expect(screen.getByText('Interactive lessons')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Start' })).toBeTruthy();
    expect(screen.getByTestId('hero-media')).toBeTruthy();
  });
});

describe('SectionHeader', () => {
  it('renders eyebrow, title, description, actions', () => {
    render(
      <SectionHeader eyebrow="Courses" title="Continue learning" description="Pick up" actions={<a href="/all">All</a>} />,
    );
    expect(screen.getByRole('heading', { name: 'Continue learning' })).toBeTruthy();
    expect(screen.getByText('Courses')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'All' })).toBeTruthy();
  });

  it('renders nothing when empty', () => {
    const { container } = render(<SectionHeader />);
    expect(container.firstChild).toBeNull();
  });
});

describe('GlassCard', () => {
  it('renders header and body', () => {
    render(
      <GlassCard title="Glass" description="Frosted">
        <p>Body</p>
      </GlassCard>,
    );
    expect(screen.getByRole('heading', { name: 'Glass' })).toBeTruthy();
    expect(screen.getByText('Body')).toBeTruthy();
  });
});

describe('InfoCard', () => {
  it('renders as a note with tone content', () => {
    render(
      <InfoCard title="Heads up" tone="warning">
        Save your work
      </InfoCard>,
    );
    expect(screen.getByRole('note')).toBeTruthy();
    expect(screen.getByText('Save your work')).toBeTruthy();
  });
});

describe('StoryCard', () => {
  it('renders step badge, title, and body', () => {
    render(
      <StoryCard step={1} icon="☕" title="The coffee shop">
        A customer orders a latte.
      </StoryCard>,
    );
    expect(screen.getByText('The coffee shop')).toBeTruthy();
    expect(screen.getByText('1')).toBeTruthy();
    expect(screen.getByText('A customer orders a latte.')).toBeTruthy();
  });
});

describe('ImageCard', () => {
  it('renders lazy image and body', () => {
    render(<ImageCard src="/pic.png" alt="Preview" title="Card" description="Desc" />);
    const img = screen.getByRole('img', { name: 'Preview' });
    expect(img.getAttribute('loading')).toBe('lazy');
    expect(screen.getByRole('heading', { name: 'Card' })).toBeTruthy();
  });

  it('renders custom visual instead of img', () => {
    render(<ImageCard visual={<div data-testid="custom-visual" />} title="V" />);
    expect(screen.getByTestId('custom-visual')).toBeTruthy();
    expect(screen.queryByRole('img')).toBeNull();
  });
});

describe('FeatureCard', () => {
  it('renders icon tile, title, and action', () => {
    render(
      <FeatureCard icon={<svg />} title="AI Tutor" description="Ask anything" action={<a href="/tutor">Open</a>} />,
    );
    expect(screen.getByRole('heading', { name: 'AI Tutor' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Open' })).toBeTruthy();
  });
});

describe('AnimatedButton', () => {
  it('renders a working button', () => {
    const onClick = vi.fn();
    render(<AnimatedButton onClick={onClick}>Press me</AnimatedButton>);
    fireEvent.click(screen.getByRole('button', { name: 'Press me' }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('supports disabled state', () => {
    render(<AnimatedButton disabled>Nope</AnimatedButton>);
    expect((screen.getByRole('button', { name: 'Nope' }) as HTMLButtonElement).disabled).toBe(true);
  });
});

describe('ProgressCard', () => {
  it('computes and shows percentage with a progressbar', () => {
    render(<ProgressCard title="Python Basics" value={12} max={30} hint="12 of 30 lessons" />);
    expect(screen.getByText('40%')).toBeTruthy();
    expect(screen.getByRole('progressbar')).toBeTruthy();
    expect(screen.getByText('12 of 30 lessons')).toBeTruthy();
  });
});

describe('AchievementCard', () => {
  it('renders earned achievement with reward', () => {
    render(<AchievementCard title="First Steps" icon="🏅" earned earnedLabel="Earned today" reward="+50 XP" />);
    expect(screen.getByText('First Steps')).toBeTruthy();
    expect(screen.getByText('Earned today')).toBeTruthy();
    expect(screen.getByText('+50 XP')).toBeTruthy();
    expect(screen.queryByText('Locked')).toBeNull();
  });

  it('marks locked achievements for screen readers', () => {
    render(<AchievementCard title="Marathon" icon="🏅" />);
    expect(screen.getByText('Locked')).toBeTruthy();
  });
});

describe('TimelineCard', () => {
  it('renders all timeline entries', () => {
    render(
      <TimelineCard
        title="This week"
        items={[
          { title: 'Finished Loops', time: 'Mon' },
          { title: 'Started Functions', description: 'Chapter 5', time: 'Wed' },
        ]}
      />,
    );
    expect(screen.getByRole('heading', { name: 'This week' })).toBeTruthy();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText('Chapter 5')).toBeTruthy();
  });
});

describe('FlowchartCard', () => {
  it('renders numbered steps', () => {
    render(
      <FlowchartCard title="How it runs" steps={[{ label: 'Write' }, { label: 'Run' }, { label: 'Debug' }]} />,
    );
    expect(screen.getByText('Write')).toBeTruthy();
    expect(screen.getByText('Run')).toBeTruthy();
    expect(screen.getByText('Debug')).toBeTruthy();
  });
});

describe('QuizCard', () => {
  const options = [
    { id: 'a', label: 'A list' },
    { id: 'b', label: 'A dict' },
  ];

  it('selects an option via the radio group', () => {
    const onSelect = vi.fn();
    render(<QuizCard question="What is []?" options={options} onSelect={onSelect} />);
    expect(screen.getByRole('radiogroup')).toBeTruthy();
    fireEvent.click(screen.getByRole('radio', { name: 'A list' }));
    expect(onSelect).toHaveBeenCalledWith('a');
  });

  it('reveals answer state and explanation, disabling input', () => {
    render(
      <QuizCard
        question="What is []?"
        options={options}
        selectedId="b"
        correctId="a"
        revealed
        explanation="Square brackets create a list."
      />,
    );
    expect(screen.getByText('Square brackets create a list.')).toBeTruthy();
    expect((screen.getByRole('radio', { name: /A list/ }) as HTMLButtonElement).disabled).toBe(true);
  });
});

describe('PlaygroundContainer', () => {
  it('renders title, language, toolbar, editor, and console', () => {
    render(
      <PlaygroundContainer title="main.py" language="python" toolbar={<button>Run</button>} console="Hello, world!">
        <textarea aria-label="Editor" />
      </PlaygroundContainer>,
    );
    expect(screen.getByText('main.py')).toBeTruthy();
    expect(screen.getByText('python')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Run' })).toBeTruthy();
    expect(screen.getByRole('log')).toBeTruthy();
    expect(screen.getByText('Hello, world!')).toBeTruthy();
  });
});

describe('NotesCard', () => {
  it('renders note with tags and pinned state', () => {
    render(
      <NotesCard title="Loops recap" meta="Edited 2h ago" pinned tags={['python', 'loops']}>
        for loops iterate over sequences.
      </NotesCard>,
    );
    expect(screen.getByText('Loops recap')).toBeTruthy();
    expect(screen.getByText('Pinned')).toBeTruthy();
    expect(screen.getByText('#python')).toBeTruthy();
    expect(screen.getByText('#loops')).toBeTruthy();
  });
});

describe('AiChatBubble', () => {
  it('renders assistant message with name', () => {
    render(
      <AiChatBubble role="assistant" name="Py">
        Lists are ordered collections.
      </AiChatBubble>,
    );
    expect(screen.getByText('Py')).toBeTruthy();
    expect(screen.getByText('Lists are ordered collections.')).toBeTruthy();
  });

  it('shows typing indicator', () => {
    render(<AiChatBubble isTyping />);
    expect(screen.getByRole('status', { name: 'Typing' })).toBeTruthy();
  });
});

describe('StatisticsCard', () => {
  it('renders label, trend, and hint', () => {
    render(<StatisticsCard label="XP earned" value={1250} delta={12} hint="vs last week" animated={false} />);
    expect(screen.getByText('XP earned')).toBeTruthy();
    expect(screen.getByText('1,250')).toBeTruthy();
    expect(screen.getByText('12%')).toBeTruthy();
    expect(screen.getByText('increase')).toBeTruthy();
  });
});

describe('reused primitives (no duplicates)', () => {
  it('CodeBlock renders code with language header', () => {
    render(<CodeBlock code={'print("hi")'} language="python" />);
    expect(screen.getByText('python')).toBeTruthy();
    expect(screen.getByText('print("hi")')).toBeTruthy();
  });

  it('EmptyState renders title, description, action', () => {
    render(<EmptyState title="No notes yet" description="Create your first note" action={<button>New note</button>} />);
    expect(screen.getByRole('status')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'New note' })).toBeTruthy();
  });

  it('Skeleton renders loading state', () => {
    render(<Skeleton width={120} height={16} />);
    expect(screen.getByRole('status', { name: 'Loading' })).toBeTruthy();
  });
});
