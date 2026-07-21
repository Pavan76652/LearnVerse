import { useRef, useState } from 'react';
import { Button, Input, Textarea } from '@learnverse/ui';
import type { ContentBlockRecord } from '@learnverse/content-engine';
import { BookOpen, Braces, Printer } from 'lucide-react';
import { QuizLayout } from '../../../layouts';
import { BlockShell } from '../components/BlockShell';
import { RichMarkdown } from '../components/RichMarkdown';
import { AiTutorPanel } from '../../ai-tutor-engine/components/AiTutorPanel';

export function QuizBlock({ block }: { block: ContentBlockRecord<'quiz'> }) {
  const { title, questions, passingScore } = block.payload;
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const score = submitted
    ? Math.round(
        (questions.filter((q) => answers[q.id] && q.options.find((o) => o.id === answers[q.id])?.isCorrect).length /
          Math.max(questions.length, 1)) *
          100,
      )
    : 0;

  return (
    <BlockShell type="quiz" title={title} status={block.status}>
      <QuizLayout
        footer={
          !submitted ? (
            <Button size="sm" onClick={() => setSubmitted(true)}>Submit Quiz</Button>
          ) : (
            <p className="font-semibold">Score: {score}% {score >= (passingScore ?? 70) ? '— Passed!' : '— Try again'}</p>
          )
        }
      >
        {questions.map((q, qi) => (
          <fieldset key={q.id} className="space-y-2">
            <legend className="font-medium">{qi + 1}. {q.prompt}</legend>
            {q.options.map((opt) => (
              <label key={opt.id} className="flex cursor-pointer items-center gap-2 rounded-lv p-2 hover:bg-background-subtle">
                <input
                  type="radio"
                  name={q.id}
                  value={opt.id}
                  checked={answers[q.id] === opt.id}
                  disabled={submitted}
                  onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: opt.id }))}
                />
                <span>{opt.text}</span>
                {submitted && opt.isCorrect ? <span className="text-xs text-success">✓</span> : null}
              </label>
            ))}
            {submitted && q.explanation ? <p className="text-sm text-foreground-muted">{q.explanation}</p> : null}
          </fieldset>
        ))}
      </QuizLayout>
    </BlockShell>
  );
}

export function AssignmentBlock({ block }: { block: ContentBlockRecord<'assignment'> }) {
  const [content, setContent] = useState('');
  const [submitted, setSubmitted] = useState(false);
  return (
    <BlockShell type="assignment" title={block.payload.title} status={block.status}>
      <RichMarkdown content={block.payload.instructions} />
      <Textarea className="mt-4" label="Your submission" rows={6} value={content} onChange={(e) => setContent(e.target.value)} disabled={submitted} />
      <Button className="mt-3" size="sm" disabled={submitted || !content.trim()} onClick={() => setSubmitted(true)}>
        {submitted ? 'Submitted' : 'Submit Assignment'}
      </Button>
    </BlockShell>
  );
}

export function FlashcardsBlock({ block }: { block: ContentBlockRecord<'flashcards'> }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const cards = block.payload.cards;
  if (!cards.length) return <BlockShell type="flashcards" title={block.payload.title} status={block.status}><p className="text-sm text-foreground-muted">No cards.</p></BlockShell>;
  const card = cards[index]!;
  return (
    <BlockShell type="flashcards" title={block.payload.title} status={block.status}>
      <button
        type="button"
        className="min-h-[160px] w-full rounded-lv-lg border border-border bg-background-subtle p-6 text-center transition-transform hover:scale-[1.01]"
        onClick={() => setFlipped((f) => !f)}
      >
        <p className="text-lg font-medium">{flipped ? card.back : card.front}</p>
        <p className="mt-2 text-xs text-foreground-muted">Click to flip</p>
      </button>
      <div className="mt-3 flex justify-between">
        <Button size="sm" variant="outline" disabled={index === 0} onClick={() => { setIndex((i) => i - 1); setFlipped(false); }}>Previous</Button>
        <span className="text-sm text-foreground-muted">{index + 1} / {cards.length}</span>
        <Button size="sm" variant="outline" disabled={index >= cards.length - 1} onClick={() => { setIndex((i) => i + 1); setFlipped(false); }}>Next</Button>
      </div>
    </BlockShell>
  );
}

export function MiniProjectBlock({ block }: { block: ContentBlockRecord<'mini_project'> }) {
  return (
    <BlockShell type="mini_project" title={block.payload.title} status={block.status}>
      <RichMarkdown content={block.payload.brief} />
      {block.payload.rubric ? <RichMarkdown content={block.payload.rubric} className="mt-4" /> : null}
      <Input className="mt-4" label="Repository URL" placeholder="https://github.com/..." />
    </BlockShell>
  );
}

export function CapstoneProjectBlock({ block }: { block: ContentBlockRecord<'capstone_project'> }) {
  return (
    <BlockShell type="capstone_project" title={block.payload.title} status={block.status}>
      <RichMarkdown content={block.payload.brief} />
      {block.payload.rubric ? <RichMarkdown content={block.payload.rubric} className="mt-4" /> : null}
    </BlockShell>
  );
}

export function AiTutorBlock({ block, courseId, lessonId }: { block: ContentBlockRecord<'ai_tutor'>; courseId?: string; lessonId?: string }) {
  if (!courseId) return <BlockShell type="ai_tutor" title={block.payload.title ?? 'AI Tutor'} status={block.status}><p className="text-sm text-foreground-muted">AI Tutor requires course context.</p></BlockShell>;
  return (
    <BlockShell type="ai_tutor" title={block.payload.title ?? 'AI Tutor'} status={block.status} noPadding>
      <AiTutorPanel courseId={courseId} lessonId={lessonId ?? ''} contentBlockId={block.id} lessonContext={block.payload.context ?? undefined} />
    </BlockShell>
  );
}

function splitCheatSheet(markdown: string): Array<{ title: string; content: string }> {
  const sections: Array<{ title: string; lines: string[] }> = [];
  let current = { title: 'Quick Reference', lines: [] as string[] };
  let inCodeFence = false;

  for (const line of markdown.split('\n')) {
    if (line.trim().startsWith('```')) inCodeFence = !inCodeFence;
    const heading = !inCodeFence ? /^##\s+(.+)$/.exec(line) : null;
    if (heading?.[1]) {
      if (current.lines.some((item) => item.trim())) sections.push(current);
      current = { title: heading[1].trim(), lines: [] };
    } else {
      current.lines.push(line);
    }
  }
  if (current.lines.some((item) => item.trim())) sections.push(current);

  return sections.map((section) => ({
    title: section.title,
    content: section.lines.join('\n').trim(),
  }));
}

export function CheatSheetBlock({ block }: { block: ContentBlockRecord<'cheat_sheet'> }) {
  const printRef = useRef<HTMLDivElement | null>(null);
  const title = block.payload.title ?? block.title ?? 'Cheat Sheet';
  const sections = splitCheatSheet(block.payload.markdown);

  const printCheatSheet = () => {
    const popup = window.open('', '_blank', 'width=1000,height=750');
    if (!popup) return;
    popup.opener = null;
    popup.document.title = `${title} — LearnVerse`;
    const style = popup.document.createElement('style');
    style.textContent = `
      @page { size: A4; margin: 12mm; }
      body { color: #172033; font: 11px/1.45 Inter, ui-sans-serif, system-ui, sans-serif; margin: 0; }
      header { border-bottom: 2px solid #6366f1; margin-bottom: 14px; padding-bottom: 8px; }
      h1 { font-size: 22px; margin: 0; } h2 { font-size: 14px; margin: 0 0 8px; }
      .grid { column-count: 2; column-gap: 12px; }
      article { border: 1px solid #cbd5e1; border-radius: 8px; break-inside: avoid; margin: 0 0 12px; padding: 10px; }
      pre { background: #f1f5f9; border-radius: 6px; font-size: 9px; overflow-wrap: anywhere; padding: 8px; white-space: pre-wrap; }
      code { font-family: ui-monospace, monospace; }
      table { border-collapse: collapse; width: 100%; } th, td { border: 1px solid #cbd5e1; padding: 5px; text-align: left; }
      p, ul, ol { margin: 6px 0; } button { display: none !important; }
    `;
    popup.document.head.append(style);
    const header = popup.document.createElement('header');
    const heading = popup.document.createElement('h1');
    heading.textContent = title;
    header.append(heading);
    popup.document.body.append(header);
    if (printRef.current) {
      const printable = printRef.current.cloneNode(true) as HTMLElement;
      printable.className = 'grid';
      popup.document.body.append(printable);
    }
    popup.focus();
    window.setTimeout(() => popup.print(), 250);
  };

  return (
    <BlockShell type="cheat_sheet" title={title} status={block.status}>
      <div className="mb-5 flex items-center justify-between gap-3 rounded-lv bg-gradient-to-r from-sky-500/10 via-violet-500/10 to-emerald-500/10 p-3">
        <div className="flex items-center gap-2">
          <Braces className="h-5 w-5 text-primary" />
          <p className="text-sm text-foreground-secondary">
            Syntax, patterns, and examples at a glance
          </p>
        </div>
        <Button size="sm" variant="outline" onClick={printCheatSheet} leftIcon={<Printer className="h-4 w-4" />}>
          Print
        </Button>
      </div>
      <div ref={printRef} className="grid gap-4 md:grid-cols-2">
        {sections.map((section, index) => (
          <article
            key={`${section.title}-${index}`}
            className="break-inside-avoid rounded-lv-lg border border-border/70 bg-surface p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md"
          >
            <h2 className="mb-3 flex items-center gap-2 text-base font-semibold text-foreground">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <BookOpen className="h-4 w-4" />
              </span>
              {section.title}
            </h2>
            <RichMarkdown content={section.content} />
          </article>
        ))}
      </div>
    </BlockShell>
  );
}

export function InterviewQuestionsBlock({ block }: { block: ContentBlockRecord<'interview_questions'> }) {
  return (
    <BlockShell type="interview_questions" title={block.payload.title ?? block.title ?? 'Interview Questions'} status={block.status}>
      <ol className="list-decimal space-y-4 pl-5">
        {block.payload.questions.map((q) => (
          <li key={q.id}>
            <p className="font-medium">{q.question}</p>
            {q.difficulty ? <span className="text-xs text-foreground-muted">{q.difficulty}</span> : null}
            {q.answer ? <RichMarkdown content={q.answer} className="mt-2" /> : null}
          </li>
        ))}
      </ol>
    </BlockShell>
  );
}

export function DownloadResourcesBlock({ block }: { block: ContentBlockRecord<'download_resources'> }) {
  return (
    <BlockShell type="download_resources" title={block.payload.title ?? block.title ?? 'Downloads'} status={block.status}>
      <ul className="space-y-2">
        {block.payload.resources.map((r) => (
          <li key={r.id}>
            <a href={r.url} download className="flex items-center gap-2 text-primary hover:underline" target="_blank" rel="noreferrer">
              {r.label}
              {r.sizeLabel ? <span className="text-xs text-foreground-muted">({r.sizeLabel})</span> : null}
            </a>
          </li>
        ))}
      </ul>
    </BlockShell>
  );
}

export function ExternalLinksBlock({ block }: { block: ContentBlockRecord<'external_links'> }) {
  return (
    <BlockShell type="external_links" title={block.payload.title ?? block.title ?? 'External Links'} status={block.status}>
      <ul className="space-y-3">
        {block.payload.links.map((link) => (
          <li key={link.id}>
            <a href={link.url} className="font-medium text-primary hover:underline" target="_blank" rel="noreferrer">{link.label}</a>
            {link.description ? <p className="text-sm text-foreground-muted">{link.description}</p> : null}
          </li>
        ))}
      </ul>
    </BlockShell>
  );
}

export function LearningObjectivesBlock({ block }: { block: ContentBlockRecord<'learning_objectives'> }) {
  return (
    <BlockShell type="learning_objectives" title={block.payload.title ?? 'Learning Objectives'} status={block.status}>
      <ul className="list-disc space-y-2 pl-5">
        {block.payload.objectives.map((obj, i) => (
          <li key={i}>{obj}</li>
        ))}
      </ul>
    </BlockShell>
  );
}

export function PrerequisitesBlock({ block }: { block: ContentBlockRecord<'prerequisites'> }) {
  return (
    <BlockShell type="prerequisites" title={block.payload.title ?? 'Prerequisites'} status={block.status}>
      <ul className="list-disc space-y-2 pl-5">
        {block.payload.items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    </BlockShell>
  );
}

export function SummaryBlock({ block }: { block: ContentBlockRecord<'summary'> }) {
  return (
    <BlockShell type="summary" title={block.payload.title ?? block.title ?? 'Summary'} status={block.status}>
      <RichMarkdown content={block.payload.markdown} />
    </BlockShell>
  );
}
