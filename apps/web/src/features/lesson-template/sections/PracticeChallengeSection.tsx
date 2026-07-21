import { useMemo, useState } from 'react';
import { Badge, Button, Text } from '@learnverse/ui';
import { CheckCircle2, Eye, EyeOff, Lightbulb, Zap } from 'lucide-react';
import type { MasterLessonPracticeConfig } from '../types/master-lesson-document';

function normalizeAnswer(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

/** Practice challenge card — difficulty, hints, solution, attempts, XP. */
export function PracticeChallengeSection({ config }: { config: MasterLessonPracticeConfig }) {
  const [hintIndex, setHintIndex] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [answer, setAnswer] = useState('');
  const [status, setStatus] = useState<'idle' | 'success' | 'retry'>('idle');
  const maxAttempts = config.maxAttempts ?? 5;
  const hints = config.hints ?? [];
  const remaining = Math.max(0, maxAttempts - attempts);
  const locked = attempts >= maxAttempts || status === 'success';

  const accepted = useMemo(
    () => (config.acceptedAnswers ?? []).map(normalizeAnswer).filter(Boolean),
    [config.acceptedAnswers],
  );

  const submit = () => {
    if (locked || !answer.trim()) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    if (accepted.length === 0) {
      // No rubric — count the attempt and encourage checking the solution.
      setStatus('retry');
      return;
    }

    const ok = accepted.some(
      (expected) =>
        normalizeAnswer(answer) === expected || normalizeAnswer(answer).includes(expected),
    );
    setStatus(ok ? 'success' : 'retry');
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-border/60 bg-surface/80 shadow-sm backdrop-blur-xl">
      <div className="border-b border-border/50 bg-gradient-to-r from-rose-500/10 via-transparent to-amber-500/10 px-5 py-4 sm:px-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <Text size="caption" className="font-semibold uppercase tracking-wider text-foreground-muted">
              Practice challenge
            </Text>
            <Text className="mt-1 text-lg font-semibold tracking-tight">{config.title}</Text>
          </div>
          <div className="flex flex-wrap gap-2">
            {config.difficulty ? (
              <Badge variant="outline" className="capitalize">
                {config.difficulty}
              </Badge>
            ) : null}
            {config.xpReward != null ? (
              <Badge variant="secondary" className="gap-1">
                <Zap className="h-3 w-3 text-amber-500" />
                +{config.xpReward} XP
              </Badge>
            ) : null}
            <Badge variant="outline" className="tabular-nums">
              Attempts {attempts}/{maxAttempts}
            </Badge>
          </div>
        </div>
      </div>

      <div className="space-y-4 p-5 sm:p-6">
        <Text size="sm" className="leading-relaxed text-foreground-secondary">
          {config.prompt}
        </Text>

        <label className="block space-y-1.5">
          <Text size="caption" className="font-semibold uppercase tracking-wider text-foreground-muted">
            Your answer
          </Text>
          <textarea
            value={answer}
            onChange={(e) => {
              setAnswer(e.target.value);
              if (status === 'retry') setStatus('idle');
            }}
            disabled={locked}
            rows={4}
            placeholder={config.answerPlaceholder ?? 'Write your answer here…'}
            className="lv-focus-ring w-full resize-y rounded-2xl border border-border/70 bg-background/70 px-3.5 py-3 text-sm text-foreground placeholder:text-foreground-muted/60 disabled:cursor-not-allowed disabled:opacity-60"
          />
        </label>

        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" onClick={submit} disabled={locked || !answer.trim()}>
            {status === 'success' ? 'Solved' : remaining === 0 ? 'Out of attempts' : 'Submit attempt'}
          </Button>
          {hints.length > 0 ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="gap-1"
              onClick={() => setHintIndex((n) => Math.min(hints.length, n + 1))}
              disabled={hintIndex >= hints.length || status === 'success'}
            >
              <Lightbulb className="h-3.5 w-3.5" />
              Reveal hint {hintIndex < hints.length ? `(${hintIndex + 1}/${hints.length})` : ''}
            </Button>
          ) : null}
          {config.solution ? (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="gap-1"
              onClick={() => setShowSolution((v) => !v)}
              disabled={attempts === 0 && status !== 'success'}
              title={attempts === 0 ? 'Submit at least once before viewing the solution' : undefined}
            >
              {showSolution ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              {showSolution ? 'Hide solution' : 'Show solution'}
            </Button>
          ) : null}
        </div>

        {status === 'success' ? (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.08] px-3 py-2.5 text-emerald-800 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <Text size="sm" className="font-medium">
              Nice work
              {config.xpReward != null ? ` — +${config.xpReward} XP ready at completion.` : '.'}
            </Text>
          </div>
        ) : null}

        {status === 'retry' && !locked ? (
          <Text size="sm" className="text-amber-700 dark:text-amber-300">
            {accepted.length > 0
              ? 'Not quite — try again or reveal a hint.'
              : 'Attempt recorded. Refine your answer or peek at a hint.'}
          </Text>
        ) : null}

        {hintIndex > 0 ? (
          <ul className="space-y-2">
            {hints.slice(0, hintIndex).map((hint, i) => (
              <li
                key={`hint-${i}`}
                className="rounded-xl border border-amber-500/20 bg-amber-500/[0.06] px-3 py-2.5"
              >
                <Text size="caption" className="font-semibold text-amber-700 dark:text-amber-300">
                  Hint {i + 1}
                </Text>
                <Text size="sm" className="mt-0.5 text-foreground-secondary">
                  {hint}
                </Text>
              </li>
            ))}
          </ul>
        ) : null}

        {showSolution && config.solution ? (
          <pre className="overflow-x-auto rounded-xl border border-border/60 bg-slate-950 p-4 font-mono text-[13px] leading-relaxed text-sky-100 whitespace-pre-wrap">
            {config.solution}
          </pre>
        ) : null}
      </div>
    </div>
  );
}
