export interface Sm2State {
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
}

export interface Sm2Result extends Sm2State {
  nextReviewAt: Date;
}

/** Simplified SM-2 spaced repetition */
export function calculateNextReview(
  state: Sm2State,
  quality: number,
  now: Date = new Date(),
): Sm2Result {
  const q = Math.max(0, Math.min(5, quality));
  let { easeFactor, intervalDays, repetitions } = state;

  if (q < 3) {
    repetitions = 0;
    intervalDays = 1;
  } else {
    if (repetitions === 0) {
      intervalDays = 1;
    } else if (repetitions === 1) {
      intervalDays = 6;
    } else {
      intervalDays = Math.round(intervalDays * easeFactor);
    }
    repetitions += 1;
  }

  easeFactor = easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
  if (easeFactor < 1.3) easeFactor = 1.3;

  const nextReviewAt = new Date(now);
  nextReviewAt.setUTCDate(nextReviewAt.getUTCDate() + intervalDays);

  return { easeFactor, intervalDays, repetitions, nextReviewAt };
}

export function qualityFromKnewAnswer(knewAnswer: boolean, quality?: number): number {
  if (quality !== undefined) return quality;
  return knewAnswer ? 4 : 1;
}

export function isReminderDue(
  remindAt: Date,
  period: 'daily' | 'weekly' | 'monthly',
  lastSentAt: Date | null,
  now: Date = new Date(),
): boolean {
  if (remindAt > now) return false;
  if (!lastSentAt) return true;

  const elapsed = now.getTime() - lastSentAt.getTime();
  const day = 86400000;
  if (period === 'daily') return elapsed >= day;
  if (period === 'weekly') return elapsed >= 7 * day;
  return elapsed >= 30 * day;
}

export function nextReminderTime(
  period: 'daily' | 'weekly' | 'monthly',
  from: Date = new Date(),
): Date {
  const next = new Date(from);
  if (period === 'daily') {
    next.setUTCDate(next.getUTCDate() + 1);
  } else if (period === 'weekly') {
    next.setUTCDate(next.getUTCDate() + 7);
  } else {
    next.setUTCMonth(next.getUTCMonth() + 1);
  }
  return next;
}

export interface ExportableNote {
  title: string;
  content: string;
  lessonTitle?: string | null;
  courseTitle?: string | null;
  tags: string[];
  isRevision: boolean;
  updatedAt: string;
}

export function exportNotesToMarkdown(notes: ExportableNote[]): { content: string; filename: string } {
  const lines: string[] = ['# Learnverse Notes Export', '', `Exported: ${new Date().toISOString()}`, ''];

  for (const note of notes) {
    lines.push(`## ${note.title}${note.isRevision ? ' (Revision)' : ''}`);
    if (note.courseTitle || note.lessonTitle) {
      lines.push(`> ${[note.courseTitle, note.lessonTitle].filter(Boolean).join(' · ')}`);
    }
    if (note.tags.length > 0) {
      lines.push(`Tags: ${note.tags.map((t) => `\`${t}\``).join(', ')}`);
    }
    lines.push('', note.content, '', '---', '');
  }

  const date = new Date().toISOString().slice(0, 10);
  return { content: lines.join('\n'), filename: `learnverse-notes-${date}.md` };
}

export function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'notes';
}
