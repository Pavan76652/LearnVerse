export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function estimateMinutes(difficulty: string, index: number): number {
  const base = difficulty === 'beginner' ? 20 : difficulty === 'intermediate' ? 30 : difficulty === 'advanced' ? 40 : 45;
  return base + (index % 4) * 5;
}

export function mapAudienceToDifficulty(
  audience: string,
  lessonIndex: number,
  totalInModule: number,
): 'beginner' | 'intermediate' | 'advanced' | 'expert' {
  const ratio = lessonIndex / Math.max(totalInModule - 1, 1);
  if (audience === 'absolute_beginner' || audience === 'beginner') {
    return ratio < 0.7 ? 'beginner' : 'intermediate';
  }
  if (audience === 'intermediate') {
    return ratio < 0.5 ? 'intermediate' : 'advanced';
  }
  if (audience === 'advanced') {
    return ratio < 0.6 ? 'advanced' : 'expert';
  }
  if (audience === 'professional') {
    return ratio < 0.4 ? 'advanced' : 'expert';
  }
  return 'expert';
}
