export interface HighlightSegment {
  text: string;
  highlight: boolean;
}

/** Split `**highlight**` markers into plain / highlight segments. */
export function parseHighlights(text: string): HighlightSegment[] {
  const segments: HighlightSegment[] = [];
  const re = /\*\*(.+?)\*\*/g;
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = re.exec(text)) !== null) {
    if (match.index > last) {
      segments.push({ text: text.slice(last, match.index), highlight: false });
    }
    segments.push({ text: match[1]!, highlight: true });
    last = match.index + match[0].length;
  }
  if (last < text.length) {
    segments.push({ text: text.slice(last), highlight: false });
  }
  return segments.length > 0 ? segments : [{ text, highlight: false }];
}

/** Source length including highlight markers (for typewriter timing). */
export function sourceLength(text: string): number {
  return text.length;
}

/** Plain text without markdown markers (for accessibility). */
export function plainDialogueText(text: string): string {
  return parseHighlights(text)
    .map((s) => s.text)
    .join('');
}
