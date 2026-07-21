/** Shared scoring and progress helpers for interactive learning activities. */

export function clampProgress(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function ratioProgress(completed: number, total: number): number {
  if (total <= 0) return 100;
  return clampProgress((completed / total) * 100);
}

export function normalizeAnswer(value: string, caseSensitive = false): string {
  const trimmed = value.trim().replace(/\s+/g, ' ');
  return caseSensitive ? trimmed : trimmed.toLowerCase();
}

export function answersMatch(
  submitted: string,
  accepted: readonly string[],
  caseSensitive = false,
): boolean {
  const candidate = normalizeAnswer(submitted, caseSensitive);
  return accepted.some((answer) => normalizeAnswer(answer, caseSensitive) === candidate);
}

export function shuffleStable<T>(items: readonly T[], seed: string): T[] {
  const next = [...items];
  let hash = 0;
  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 31 + seed.charCodeAt(index)) >>> 0;
  }
  for (let index = next.length - 1; index > 0; index -= 1) {
    hash = (hash * 1664525 + 1013904223) >>> 0;
    const swapIndex = hash % (index + 1);
    const current = next[index]!;
    next[index] = next[swapIndex]!;
    next[swapIndex] = current;
  }
  return next;
}

export function choiceSelectionCorrect(
  selectedIds: ReadonlySet<string>,
  options: ReadonlyArray<{ id: string; isCorrect: boolean }>,
): boolean {
  if (options.length === 0) return false;
  return options.every((option) => selectedIds.has(option.id) === option.isCorrect);
}
