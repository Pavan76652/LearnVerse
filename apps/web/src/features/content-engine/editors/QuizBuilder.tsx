import {
  DndContext,
  closestCenter,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  QUIZ_QUESTION_TYPES,
  type QuizDifficulty,
  type QuizPayload,
  type QuizQuestionPayload,
  type QuizQuestionType,
} from '@learnverse/content-engine';
import { Badge, Button, Input, Text, Textarea, cn } from '@learnverse/ui';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  GripVertical,
  Lightbulb,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { useAdminSortableSensors } from '../../admin-cms/lib/dnd-sensors';

const TYPE_META: Record<QuizQuestionType, { label: string; description: string }> = {
  single_choice: { label: 'Single Choice', description: 'One correct answer' },
  multiple_choice: { label: 'Multiple Choice', description: 'Several correct answers' },
  true_false: { label: 'True / False', description: 'Binary statement' },
  fill_blank: { label: 'Fill in Blank', description: 'Accepted text answers' },
  drag_drop: { label: 'Drag & Drop', description: 'Move items into targets' },
  match_columns: { label: 'Match Columns', description: 'Connect related pairs' },
  code_output: { label: 'Code Output', description: 'Predict program output' },
  ordering: { label: 'Ordering', description: 'Arrange items correctly' },
};

function id(): string {
  return crypto.randomUUID();
}

function createQuestion(type: QuizQuestionType): QuizQuestionPayload {
  const base: QuizQuestionPayload = {
    id: id(),
    type,
    prompt: '',
    difficulty: 'easy',
    xpReward: 10,
    hint: null,
    explanation: null,
    options: [],
  };
  switch (type) {
    case 'single_choice':
    case 'multiple_choice':
      return {
        ...base,
        options: [
          { id: id(), text: 'Option 1', isCorrect: true },
          { id: id(), text: 'Option 2', isCorrect: false },
        ],
      };
    case 'true_false':
      return { ...base, correctAnswer: true };
    case 'fill_blank':
      return { ...base, acceptedAnswers: [''], caseSensitive: false };
    case 'drag_drop': {
      const targetId = id();
      return {
        ...base,
        dropTargets: [{ id: targetId, label: 'Target' }],
        dragItems: [{ id: id(), text: 'Item', targetId }],
      };
    }
    case 'match_columns':
      return { ...base, pairs: [{ id: id(), left: 'Left item', right: 'Right match' }] };
    case 'code_output':
      return { ...base, language: 'python', code: '', acceptedOutputs: [''] };
    case 'ordering':
      return {
        ...base,
        orderingItems: [
          { id: id(), text: 'First item' },
          { id: id(), text: 'Second item' },
        ],
      };
  }
}

function LinesEditor({
  id: fieldId,
  label,
  values,
  onChange,
  placeholder,
}: {
  id?: string;
  label: string;
  values: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
}) {
  return (
    <Textarea
      id={fieldId}
      label={label}
      rows={3}
      value={values.join('\n')}
      placeholder={placeholder}
      onChange={(event) => onChange(event.target.value.split('\n'))}
      hint="One value per line"
    />
  );
}

function SortableQuestionCard({
  question,
  index,
  expanded,
  onToggle,
  onDuplicate,
  onDelete,
  children,
}: {
  question: QuizQuestionPayload;
  index: number;
  expanded: boolean;
  onToggle: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  children: ReactNode;
}) {
  const sortable = useSortable({ id: question.id });
  const type = question.type ?? 'single_choice';
  return (
    <article
      ref={sortable.setNodeRef}
      style={{
        transform: CSS.Transform.toString(sortable.transform),
        transition: sortable.transition,
      }}
      className={cn(
        'overflow-hidden rounded-xl border border-border/70 bg-surface transition-shadow',
        expanded && 'border-primary/40 shadow-lv-md',
        sortable.isDragging && 'z-20 opacity-60 shadow-lv-xl',
      )}
    >
      <div className="flex items-center gap-2 p-2.5">
        <button
          type="button"
          className="lv-focus-ring cursor-grab touch-none rounded-md p-1.5 text-foreground-muted hover:bg-background-subtle"
          aria-label={`Reorder question ${index + 1}`}
          {...sortable.attributes}
          {...sortable.listeners}
        >
          <GripVertical className="h-4 w-4" aria-hidden />
        </button>
        <button
          type="button"
          onClick={onToggle}
          className="lv-focus-ring flex min-w-0 flex-1 items-center gap-2 rounded-md text-left"
          aria-expanded={expanded}
        >
          {expanded ? (
            <ChevronDown className="h-4 w-4 shrink-0" aria-hidden />
          ) : (
            <ChevronRight className="h-4 w-4 shrink-0" aria-hidden />
          )}
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-primary/10 text-caption font-bold text-primary">
            {index + 1}
          </span>
          <span className="min-w-0">
            <Text size="sm" className="truncate font-medium">
              {question.prompt || 'Untitled question'}
            </Text>
            <Text size="caption" className="text-foreground-muted">
              {TYPE_META[type].label} · {question.xpReward ?? 10} XP
            </Text>
          </span>
        </button>
        <Badge variant="outline" className="hidden capitalize sm:inline-flex">
          {question.difficulty ?? 'easy'}
        </Badge>
        <Button variant="ghost" size="icon-sm" onClick={onDuplicate} aria-label="Duplicate question">
          <Copy className="h-4 w-4" aria-hidden />
        </Button>
        <Button variant="ghost" size="icon-sm" onClick={onDelete} aria-label="Delete question">
          <Trash2 className="h-4 w-4 text-error" aria-hidden />
        </Button>
      </div>
      {expanded ? <div className="space-y-4 border-t border-border/60 p-4">{children}</div> : null}
    </article>
  );
}

function ChoiceEditor({
  question,
  multiple,
  onChange,
}: {
  question: QuizQuestionPayload;
  multiple: boolean;
  onChange: (question: QuizQuestionPayload) => void;
}) {
  return (
    <div className="space-y-2">
      <Text size="sm" className="font-medium">Answer options</Text>
      {question.options.map((option, index) => (
        <div key={option.id} className="flex items-center gap-2">
          <button
            type="button"
            className={cn(
              'lv-focus-ring flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border',
              option.isCorrect
                ? 'border-success bg-success/10 text-success'
                : 'border-border text-foreground-muted',
            )}
            aria-label={option.isCorrect ? 'Correct answer' : 'Mark as correct'}
            onClick={() =>
              onChange({
                ...question,
                options: question.options.map((item) => ({
                  ...item,
                  isCorrect:
                    item.id === option.id ? !item.isCorrect : multiple ? item.isCorrect : false,
                })),
              })
            }
          >
            {option.isCorrect ? <Check className="h-4 w-4" /> : index + 1}
          </button>
          <Input
            value={option.text}
            aria-label={`Option ${index + 1}`}
            onChange={(event) =>
              onChange({
                ...question,
                options: question.options.map((item) =>
                  item.id === option.id ? { ...item, text: event.target.value } : item,
                ),
              })
            }
          />
          <Button
            variant="ghost"
            size="icon-sm"
            disabled={question.options.length <= 2}
            onClick={() =>
              onChange({
                ...question,
                options: question.options.filter((item) => item.id !== option.id),
              })
            }
            aria-label={`Remove option ${index + 1}`}
          >
            <Trash2 className="h-4 w-4" aria-hidden />
          </Button>
        </div>
      ))}
      <Button
        variant="outline"
        size="sm"
        onClick={() =>
          onChange({
            ...question,
            options: [
              ...question.options,
              { id: id(), text: `Option ${question.options.length + 1}`, isCorrect: false },
            ],
          })
        }
      >
        <Plus className="h-4 w-4" /> Add option
      </Button>
    </div>
  );
}

function TypeFields({
  question,
  onChange,
}: {
  question: QuizQuestionPayload;
  onChange: (question: QuizQuestionPayload) => void;
}) {
  const type = question.type ?? 'single_choice';
  if (type === 'single_choice' || type === 'multiple_choice') {
    return <ChoiceEditor question={question} multiple={type === 'multiple_choice'} onChange={onChange} />;
  }
  if (type === 'true_false') {
    return (
      <div className="space-y-2">
        <Text size="sm" className="font-medium">Correct answer</Text>
        <div className="grid grid-cols-2 gap-2">
          {[true, false].map((value) => (
            <Button
              key={String(value)}
              variant={question.correctAnswer === value ? 'primary' : 'outline'}
              onClick={() => onChange({ ...question, correctAnswer: value })}
            >
              {value ? 'True' : 'False'}
            </Button>
          ))}
        </div>
      </div>
    );
  }
  if (type === 'fill_blank') {
    return (
      <div className="space-y-3">
        <LinesEditor
          id={`${question.id}-accepted-answers`}
          label="Accepted answers"
          values={question.acceptedAnswers ?? []}
          onChange={(acceptedAnswers) => onChange({ ...question, acceptedAnswers })}
          placeholder="Enter accepted answers"
        />
        <label className="flex items-center gap-2 text-body-sm">
          <input
            type="checkbox"
            checked={question.caseSensitive ?? false}
            onChange={(event) => onChange({ ...question, caseSensitive: event.target.checked })}
          />
          Case-sensitive answers
        </label>
      </div>
    );
  }
  if (type === 'match_columns') {
    return (
      <div className="space-y-2">
        <Text size="sm" className="font-medium">Matching pairs</Text>
        {(question.pairs ?? []).map((pair, index) => (
          <div key={pair.id} className="grid grid-cols-[1fr_1fr_auto] gap-2">
            <Input
              value={pair.left}
              aria-label={`Left item ${index + 1}`}
              onChange={(event) =>
                onChange({
                  ...question,
                  pairs: question.pairs?.map((item) =>
                    item.id === pair.id ? { ...item, left: event.target.value } : item,
                  ),
                })
              }
            />
            <Input
              value={pair.right}
              aria-label={`Right match ${index + 1}`}
              onChange={(event) =>
                onChange({
                  ...question,
                  pairs: question.pairs?.map((item) =>
                    item.id === pair.id ? { ...item, right: event.target.value } : item,
                  ),
                })
              }
            />
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() =>
                onChange({ ...question, pairs: question.pairs?.filter((item) => item.id !== pair.id) })
              }
              aria-label={`Remove pair ${index + 1}`}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            onChange({
              ...question,
              pairs: [...(question.pairs ?? []), { id: id(), left: '', right: '' }],
            })
          }
        >
          <Plus className="h-4 w-4" /> Add pair
        </Button>
      </div>
    );
  }
  if (type === 'drag_drop') {
    return (
      <div className="space-y-2">
        <Text size="sm" className="font-medium">Draggable item → drop target</Text>
        {(question.dragItems ?? []).map((item, index) => {
          const target = question.dropTargets?.find((entry) => entry.id === item.targetId);
          return (
            <div key={item.id} className="grid grid-cols-[1fr_auto_1fr_auto] items-center gap-2">
              <Input
                value={item.text}
                aria-label={`Draggable item ${index + 1}`}
                onChange={(event) =>
                  onChange({
                    ...question,
                    dragItems: question.dragItems?.map((entry) =>
                      entry.id === item.id ? { ...entry, text: event.target.value } : entry,
                    ),
                  })
                }
              />
              <span aria-hidden>→</span>
              <Input
                value={target?.label ?? ''}
                aria-label={`Drop target ${index + 1}`}
                onChange={(event) =>
                  onChange({
                    ...question,
                    dropTargets: question.dropTargets?.map((entry) =>
                      entry.id === item.targetId ? { ...entry, label: event.target.value } : entry,
                    ),
                  })
                }
              />
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() =>
                  onChange({
                    ...question,
                    dragItems: question.dragItems?.filter((entry) => entry.id !== item.id),
                    dropTargets: question.dropTargets?.filter((entry) => entry.id !== item.targetId),
                  })
                }
                aria-label={`Remove drag pair ${index + 1}`}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          );
        })}
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            const targetId = id();
            onChange({
              ...question,
              dragItems: [...(question.dragItems ?? []), { id: id(), text: '', targetId }],
              dropTargets: [...(question.dropTargets ?? []), { id: targetId, label: '' }],
            });
          }}
        >
          <Plus className="h-4 w-4" /> Add draggable pair
        </Button>
      </div>
    );
  }
  if (type === 'code_output') {
    return (
      <div className="space-y-3">
        <Input
          id={`${question.id}-language`}
          label="Language"
          value={question.language ?? ''}
          onChange={(event) => onChange({ ...question, language: event.target.value })}
        />
        <Textarea
          id={`${question.id}-code`}
          label="Code"
          rows={7}
          className="font-mono text-sm"
          value={question.code ?? ''}
          onChange={(event) => onChange({ ...question, code: event.target.value })}
        />
        <LinesEditor
          id={`${question.id}-accepted-outputs`}
          label="Accepted outputs"
          values={question.acceptedOutputs ?? []}
          onChange={(acceptedOutputs) => onChange({ ...question, acceptedOutputs })}
        />
      </div>
    );
  }
  return (
    <div className="space-y-2">
      <Text size="sm" className="font-medium">Correct order</Text>
      {(question.orderingItems ?? []).map((item, index) => (
        <div key={item.id} className="flex items-center gap-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-caption font-bold text-primary">
            {index + 1}
          </span>
          <Input
            value={item.text}
            aria-label={`Ordering item ${index + 1}`}
            onChange={(event) =>
              onChange({
                ...question,
                orderingItems: question.orderingItems?.map((entry) =>
                  entry.id === item.id ? { ...entry, text: event.target.value } : entry,
                ),
              })
            }
          />
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() =>
              onChange({
                ...question,
                orderingItems: question.orderingItems?.filter((entry) => entry.id !== item.id),
              })
            }
            aria-label={`Remove ordering item ${index + 1}`}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ))}
      <Button
        variant="outline"
        size="sm"
        onClick={() =>
          onChange({
            ...question,
            orderingItems: [...(question.orderingItems ?? []), { id: id(), text: '' }],
          })
        }
      >
        <Plus className="h-4 w-4" /> Add item
      </Button>
    </div>
  );
}

export interface QuizBuilderProps {
  value: QuizPayload;
  onChange: (value: QuizPayload) => void;
}

/** Reusable no-code quiz authoring interface used by the CMS Quiz block. */
export function QuizBuilder({ value, onChange }: QuizBuilderProps) {
  const [expandedId, setExpandedId] = useState<string | undefined>(value.questions[0]?.id);
  const sensors = useAdminSortableSensors();

  const patchQuestion = (idToPatch: string, question: QuizQuestionPayload) => {
    onChange({
      ...value,
      questions: value.questions.map((item) => (item.id === idToPatch ? question : item)),
    });
  };

  const addQuestion = (type: QuizQuestionType) => {
    const question = createQuestion(type);
    onChange({ ...value, questions: [...value.questions, question] });
    setExpandedId(question.id);
  };

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const from = value.questions.findIndex((question) => question.id === active.id);
    const to = value.questions.findIndex((question) => question.id === over.id);
    if (from < 0 || to < 0) return;
    onChange({ ...value, questions: arrayMove(value.questions, from, to) });
  };

  return (
    <div className="space-y-5" data-editor-type="quiz-builder">
      <div className="rounded-xl border border-primary/20 bg-primary/5 p-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" aria-hidden />
          <Text size="sm" className="font-semibold">No-code Quiz Builder</Text>
        </div>
        <Text size="caption" className="mt-1 text-foreground-muted">
          Choose a question type, configure answers, then add hints and feedback.
        </Text>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Input
          label="Quiz title"
          value={value.title}
          onChange={(event) => onChange({ ...value, title: event.target.value })}
        />
        <Input
          label="Passing score (%)"
          type="number"
          min={0}
          max={100}
          value={String(value.passingScore ?? 70)}
          onChange={(event) =>
            onChange({ ...value, passingScore: Math.min(100, Math.max(0, Number(event.target.value))) })
          }
        />
        <Input
          label="Total XP reward"
          type="number"
          min={0}
          value={String(value.xpReward ?? 100)}
          onChange={(event) => onChange({ ...value, xpReward: Math.max(0, Number(event.target.value)) })}
        />
        <label className="flex items-end gap-2 pb-2 text-body-sm">
          <input
            type="checkbox"
            checked={value.shuffleQuestions ?? false}
            onChange={(event) => onChange({ ...value, shuffleQuestions: event.target.checked })}
          />
          Shuffle questions
        </label>
      </div>

      <div>
        <Text size="sm" className="mb-2 font-semibold">Add question</Text>
        <div className="grid grid-cols-2 gap-2">
          {QUIZ_QUESTION_TYPES.map((type) => (
            <Button
              key={type}
              variant="outline"
              className="h-auto justify-start px-2.5 py-2 text-left"
              onClick={() => addQuestion(type)}
              title={TYPE_META[type].description}
            >
              <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden />
              <span className="truncate text-caption">{TYPE_META[type].label}</span>
            </Button>
          ))}
        </div>
      </div>

      {value.questions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-6 text-center">
          <Text size="sm" className="font-medium">No questions yet</Text>
          <Text size="caption" className="text-foreground-muted">
            Choose a question type above to begin.
          </Text>
        </div>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext
            items={value.questions.map((question) => question.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-3">
              {value.questions.map((question, index) => (
                <SortableQuestionCard
                  key={question.id}
                  question={question}
                  index={index}
                  expanded={expandedId === question.id}
                  onToggle={() => setExpandedId(expandedId === question.id ? undefined : question.id)}
                  onDuplicate={() => {
                    const copy = { ...structuredClone(question), id: id() };
                    onChange({ ...value, questions: [...value.questions, copy] });
                    setExpandedId(copy.id);
                  }}
                  onDelete={() =>
                    onChange({
                      ...value,
                      questions: value.questions.filter((item) => item.id !== question.id),
                    })
                  }
                >
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="space-y-1.5">
                      <Text size="sm" className="font-medium">Question type</Text>
                      <select
                        value={question.type ?? 'single_choice'}
                        onChange={(event) => {
                          const next = createQuestion(event.target.value as QuizQuestionType);
                          patchQuestion(question.id, {
                            ...next,
                            id: question.id,
                            prompt: question.prompt,
                            difficulty: question.difficulty,
                            xpReward: question.xpReward,
                            hint: question.hint,
                            explanation: question.explanation,
                          });
                        }}
                        className="lv-focus-ring h-10 w-full rounded-lv border border-border bg-surface px-3 text-body-sm"
                      >
                        {QUIZ_QUESTION_TYPES.map((type) => (
                          <option key={type} value={type}>{TYPE_META[type].label}</option>
                        ))}
                      </select>
                    </label>
                    <label className="space-y-1.5">
                      <Text size="sm" className="font-medium">Difficulty</Text>
                      <select
                        value={question.difficulty ?? 'easy'}
                        onChange={(event) =>
                          patchQuestion(question.id, {
                            ...question,
                            difficulty: event.target.value as QuizDifficulty,
                          })
                        }
                        className="lv-focus-ring h-10 w-full rounded-lv border border-border bg-surface px-3 text-body-sm"
                      >
                        <option value="easy">Easy</option>
                        <option value="medium">Medium</option>
                        <option value="hard">Hard</option>
                      </select>
                    </label>
                  </div>
                  <Textarea
                    id={`${question.id}-prompt`}
                    label="Question"
                    rows={3}
                    value={question.prompt}
                    onChange={(event) =>
                      patchQuestion(question.id, { ...question, prompt: event.target.value })
                    }
                  />
                  <Input
                    id={`${question.id}-xp`}
                    label="XP reward"
                    type="number"
                    min={0}
                    value={String(question.xpReward ?? 10)}
                    onChange={(event) =>
                      patchQuestion(question.id, {
                        ...question,
                        xpReward: Math.max(0, Number(event.target.value)),
                      })
                    }
                  />
                  <TypeFields
                    question={question}
                    onChange={(next) => patchQuestion(question.id, next)}
                  />
                  <div className="rounded-xl border border-warning/30 bg-warning/5 p-3">
                    <div className="mb-2 flex items-center gap-2">
                      <Lightbulb className="h-4 w-4 text-warning" aria-hidden />
                      <Text size="sm" className="font-medium">Learner guidance</Text>
                    </div>
                    <div className="space-y-3">
                      <Textarea
                        id={`${question.id}-hint`}
                        label="Hint"
                        rows={2}
                        value={question.hint ?? ''}
                        onChange={(event) =>
                          patchQuestion(question.id, { ...question, hint: event.target.value })
                        }
                      />
                      <Textarea
                        id={`${question.id}-explanation`}
                        label="Explanation"
                        rows={3}
                        value={question.explanation ?? ''}
                        onChange={(event) =>
                          patchQuestion(question.id, {
                            ...question,
                            explanation: event.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                </SortableQuestionCard>
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}
    </div>
  );
}
