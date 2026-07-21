import { useMemo, useState } from 'react';
import { Badge, Button, Text } from '@learnverse/ui';
import { CheckCircle2, GripVertical, RotateCcw, XCircle } from 'lucide-react';
import type {
  MasterLessonQuizConfig,
  QuizQuestionConfig,
} from '../types/master-lesson-document';

type AnswerState = {
  selectedIds: string[];
  orderIds: string[];
  match: Record<string, string>;
  drag: Record<string, string>;
  selectedLeftId: string | null;
  selectedDragId: string | null;
  submitted: boolean;
  correct: boolean | null;
};

function shuffleIds(ids: string[]): string[] {
  const next = [...ids];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = next[i]!;
    next[i] = next[j]!;
    next[j] = tmp;
  }
  // Avoid accidentally keeping the correct order on tiny lists
  if (next.length > 1 && next.every((id, i) => id === ids[i])) {
    const last = next.pop()!;
    next.unshift(last);
  }
  return next;
}

function emptyAnswer(q: QuizQuestionConfig): AnswerState {
  const orderSource = q.orderItems?.map((i) => i.id) ?? [];
  return {
    selectedIds: [],
    orderIds: orderSource.length > 1 ? shuffleIds(orderSource) : orderSource,
    match: {},
    drag: {},
    selectedLeftId: null,
    selectedDragId: null,
    submitted: false,
    correct: null,
  };
}

function gradeQuestion(q: QuizQuestionConfig, answer: AnswerState): boolean {
  if (q.type === 'mcq' || q.type === 'true_false') {
    const correct = [...(q.correctOptionIds ?? [])].sort().join(',');
    const selected = [...answer.selectedIds].sort().join(',');
    return correct === selected && correct.length > 0;
  }
  if (q.type === 'ordering') {
    const expected = q.orderItems?.map((i) => i.id).join(',') ?? '';
    return answer.orderIds.join(',') === expected;
  }
  if (q.type === 'match') {
    const pairs = q.matchPairs ?? [];
    if (pairs.length === 0) return false;
    return pairs.every((p) => answer.match[p.leftId] === p.rightId);
  }
  if (q.type === 'drag_drop') {
    const items = q.dragItems ?? [];
    if (items.length === 0) return false;
    return items.every((item) => answer.drag[item.id] === item.targetId);
  }
  return false;
}

function QuestionCard({
  question,
  index,
}: {
  question: QuizQuestionConfig;
  index: number;
}) {
  const [answer, setAnswer] = useState<AnswerState>(() => emptyAnswer(question));

  const rightOptions = useMemo(() => {
    const rights = question.matchPairs?.map((p) => ({ id: p.rightId, label: p.right })) ?? [];
    return shuffleIds(rights.map((r) => r.id))
      .map((id) => rights.find((r) => r.id === id)!)
      .filter(Boolean);
  }, [question.matchPairs]);

  const toggleOption = (id: string) => {
    if (answer.submitted) return;
    setAnswer((prev) => {
      const multi = (question.correctOptionIds?.length ?? 0) > 1;
      if (!multi) return { ...prev, selectedIds: [id] };
      const has = prev.selectedIds.includes(id);
      return {
        ...prev,
        selectedIds: has ? prev.selectedIds.filter((x) => x !== id) : [...prev.selectedIds, id],
      };
    });
  };

  const submit = () => {
    const correct = gradeQuestion(question, answer);
    setAnswer((prev) => ({ ...prev, submitted: true, correct }));
  };

  const retry = () => {
    setAnswer(emptyAnswer(question));
  };

  const moveOrder = (from: number, dir: -1 | 1) => {
    if (answer.submitted) return;
    const to = from + dir;
    if (to < 0 || to >= answer.orderIds.length) return;
    setAnswer((prev) => {
      const next = [...prev.orderIds];
      const tmp = next[from]!;
      next[from] = next[to]!;
      next[to] = tmp;
      return { ...prev, orderIds: next };
    });
  };

  const onMatchLeft = (leftId: string) => {
    if (answer.submitted) return;
    setAnswer((prev) => ({
      ...prev,
      selectedLeftId: prev.selectedLeftId === leftId ? null : leftId,
    }));
  };

  const onMatchRight = (rightId: string) => {
    if (answer.submitted || !answer.selectedLeftId) return;
    const leftId = answer.selectedLeftId;
    setAnswer((prev) => {
      const nextMatch = { ...prev.match };
      for (const [l, r] of Object.entries(nextMatch)) {
        if (r === rightId) delete nextMatch[l];
      }
      nextMatch[leftId] = rightId;
      return { ...prev, match: nextMatch, selectedLeftId: null };
    });
  };

  const onPickDragItem = (itemId: string) => {
    if (answer.submitted) return;
    setAnswer((prev) => ({
      ...prev,
      selectedDragId: prev.selectedDragId === itemId ? null : itemId,
    }));
  };

  const onDropTarget = (targetId: string) => {
    if (answer.submitted || !answer.selectedDragId) return;
    const itemId = answer.selectedDragId;
    setAnswer((prev) => ({
      ...prev,
      drag: { ...prev.drag, [itemId]: targetId },
      selectedDragId: null,
    }));
  };

  const pairedRightIds = new Set(Object.values(answer.match));
  const placedItemIds = new Set(Object.keys(answer.drag));

  return (
    <div className="rounded-2xl border border-border/60 bg-surface/80 p-4 shadow-sm backdrop-blur-xl sm:p-5">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Badge variant="outline">Q{index + 1}</Badge>
        <Badge variant="secondary" className="capitalize">
          {question.type.replace('_', ' ')}
        </Badge>
      </div>
      <Text className="font-medium text-foreground">{question.prompt}</Text>

      {(question.type === 'mcq' || question.type === 'true_false') && question.options ? (
        <ul className="mt-3 space-y-2">
          {question.options.map((opt) => {
            const selected = answer.selectedIds.includes(opt.id);
            const showResult = answer.submitted;
            const isCorrectOpt = question.correctOptionIds?.includes(opt.id);
            let tone =
              selected
                ? 'border-sky-500 bg-sky-500/10 text-foreground'
                : 'border-border/60 bg-background/50 text-foreground-secondary hover:border-border';
            if (showResult && isCorrectOpt) {
              tone = 'border-emerald-500/50 bg-emerald-500/10 text-foreground';
            } else if (showResult && selected && !isCorrectOpt) {
              tone = 'border-rose-500/50 bg-rose-500/10 text-foreground';
            }
            return (
              <li key={opt.id}>
                <button
                  type="button"
                  onClick={() => toggleOption(opt.id)}
                  disabled={answer.submitted}
                  className={`w-full rounded-xl border px-3 py-2.5 text-left text-sm transition-colors ${tone}`}
                >
                  {opt.label}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}

      {question.type === 'ordering' && question.orderItems ? (
        <ul className="mt-3 space-y-2">
          {answer.orderIds.map((id, i) => {
            const item = question.orderItems?.find((o) => o.id === id);
            if (!item) return null;
            return (
              <li
                key={id}
                className="flex items-center justify-between gap-2 rounded-xl border border-border/60 bg-background/50 px-3 py-2"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <GripVertical className="h-4 w-4 shrink-0 text-foreground-muted" aria-hidden />
                  <Text size="sm">
                    <span className="mr-2 tabular-nums text-foreground-muted">{i + 1}.</span>
                    {item.label}
                  </Text>
                </div>
                <div className="flex gap-1">
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    disabled={answer.submitted || i === 0}
                    onClick={() => moveOrder(i, -1)}
                    aria-label="Move up"
                  >
                    ↑
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    disabled={answer.submitted || i === answer.orderIds.length - 1}
                    onClick={() => moveOrder(i, 1)}
                    aria-label="Move down"
                  >
                    ↓
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}

      {question.type === 'match' && question.matchPairs ? (
        <div className="mt-3 space-y-3">
          <Text size="caption" className="text-foreground-muted">
            Tap a left item, then tap its match on the right.
          </Text>
          <div className="grid gap-3 sm:grid-cols-2">
            <ul className="space-y-2">
              {question.matchPairs.map((pair) => {
                const paired = Boolean(answer.match[pair.leftId]);
                const selected = answer.selectedLeftId === pair.leftId;
                return (
                  <li key={pair.leftId}>
                    <button
                      type="button"
                      disabled={answer.submitted}
                      onClick={() => onMatchLeft(pair.leftId)}
                      className={`w-full rounded-xl border px-3 py-2.5 text-left text-sm transition-colors ${
                        selected
                          ? 'border-sky-500 bg-sky-500/15'
                          : paired
                            ? 'border-emerald-500/40 bg-emerald-500/10'
                            : 'border-border/60 bg-background/50'
                      }`}
                    >
                      {pair.left}
                      {paired ? (
                        <span className="mt-1 block text-caption text-foreground-muted">
                          → {question.matchPairs?.find((p) => p.rightId === answer.match[pair.leftId])?.right}
                        </span>
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ul>
            <ul className="space-y-2">
              {rightOptions.map((opt) => {
                const used = pairedRightIds.has(opt.id);
                return (
                  <li key={opt.id}>
                    <button
                      type="button"
                      disabled={answer.submitted || (used && !answer.selectedLeftId)}
                      onClick={() => onMatchRight(opt.id)}
                      className={`w-full rounded-xl border px-3 py-2.5 text-left text-sm transition-colors ${
                        used
                          ? 'border-border/40 bg-background/30 text-foreground-muted'
                          : answer.selectedLeftId
                            ? 'border-sky-500/50 bg-sky-500/10 hover:border-sky-500'
                            : 'border-border/60 bg-background/50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      ) : null}

      {question.type === 'drag_drop' && question.dragItems && question.dropTargets ? (
        <div className="mt-3 space-y-3">
          <Text size="caption" className="text-foreground-muted">
            Select an item, then place it on a zone.
          </Text>
          <div className="flex flex-wrap gap-2">
            {question.dragItems.map((item) => {
              const placed = placedItemIds.has(item.id);
              const selected = answer.selectedDragId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={answer.submitted || placed}
                  onClick={() => onPickDragItem(item.id)}
                  className={`rounded-xl border px-3 py-2 text-sm transition-colors ${
                    selected
                      ? 'border-sky-500 bg-sky-500/15'
                      : placed
                        ? 'border-border/40 bg-background/30 text-foreground-muted line-through'
                        : 'border-border/60 bg-background/60 hover:border-border'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {question.dropTargets.map((target) => {
              const placedHere = question.dragItems?.filter(
                (item) => answer.drag[item.id] === target.id,
              );
              return (
                <button
                  key={target.id}
                  type="button"
                  disabled={answer.submitted || !answer.selectedDragId}
                  onClick={() => onDropTarget(target.id)}
                  className={`min-h-[4.5rem] rounded-2xl border border-dashed px-3 py-3 text-left transition-colors ${
                    answer.selectedDragId
                      ? 'border-sky-500/50 bg-sky-500/[0.06]'
                      : 'border-border/60 bg-background/40'
                  }`}
                >
                  <Text size="caption" className="font-semibold uppercase tracking-wider text-foreground-muted">
                    {target.label}
                  </Text>
                  <ul className="mt-2 space-y-1">
                    {(placedHere ?? []).map((item) => (
                      <li key={item.id}>
                        <Text size="sm" className="text-foreground">
                          {item.label}
                        </Text>
                      </li>
                    ))}
                    {(placedHere ?? []).length === 0 ? (
                      <Text size="sm" className="text-foreground-muted">
                        Empty
                      </Text>
                    ) : null}
                  </ul>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {!answer.submitted ? (
          <Button type="button" size="sm" onClick={submit}>
            Check answer
          </Button>
        ) : (
          <Button type="button" size="sm" variant="outline" className="gap-1" onClick={retry}>
            <RotateCcw className="h-3.5 w-3.5" />
            Try again
          </Button>
        )}
        {answer.submitted ? (
          <span
            className={`inline-flex items-center gap-1 text-sm font-medium ${
              answer.correct ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            {answer.correct ? (
              <>
                <CheckCircle2 className="h-4 w-4" /> Correct
              </>
            ) : (
              <>
                <XCircle className="h-4 w-4" /> Not quite
              </>
            )}
          </span>
        ) : null}
      </div>

      {answer.submitted && question.explanation ? (
        <Text
          size="sm"
          className="mt-3 rounded-xl border border-border/50 bg-background/50 px-3 py-2 text-foreground-secondary"
        >
          {question.explanation}
        </Text>
      ) : null}
    </div>
  );
}

/** Multi-format quiz with immediate feedback. */
export function QuizSection({ config }: { config: MasterLessonQuizConfig }) {
  const questions = useMemo(() => config.questions, [config.questions]);

  if (questions.length === 0) {
    return (
      <Text size="sm" className="text-foreground-muted">
        No quiz questions configured.
      </Text>
    );
  }

  return (
    <div className="space-y-4">
      <Text size="caption" className="font-semibold uppercase tracking-wider text-foreground-muted">
        {config.title ?? 'Quiz'}
      </Text>
      {questions.map((q, i) => (
        <QuestionCard key={q.id} question={q} index={i} />
      ))}
    </div>
  );
}
