import { useState } from 'react';
import { Button, Card, CardContent, CardHeader, CardTitle, Input, Text } from '@learnverse/ui';
import type { BookmarkItem, NoteHighlightItem } from '@learnverse/types';
import { Bookmark, Highlighter, Pin, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDeleteBookmark, useDeleteHighlight, useTogglePinBookmark } from '../hooks/use-notes-revision';

export function BookmarksPanel({ bookmarks }: { bookmarks: BookmarkItem[] }) {
  const deleteBookmark = useDeleteBookmark();
  const togglePin = useTogglePinBookmark();

  if (bookmarks.length === 0) {
    return (
      <Text size="sm" className="text-foreground-muted">
        No bookmarks yet. Bookmark topics while studying lessons.
      </Text>
    );
  }

  return (
    <div className="space-y-2">
      {bookmarks.map((item) => (
        <div
          key={item.id}
          className="group flex items-start justify-between gap-2 rounded-lv border p-3 transition-colors hover:bg-background-subtle"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Bookmark className="h-4 w-4 shrink-0 text-primary" />
              <Text className="font-medium">{item.topicTitle ?? item.lessonTitle}</Text>
              {item.isPinned ? <Pin className="h-3 w-3 fill-primary text-primary" /> : null}
            </div>
            <Text size="sm" className="text-foreground-muted">
              {item.courseTitle} · {item.lessonTitle}
            </Text>
            {item.highlightedText ? (
              <blockquote className="mt-2 border-l-2 border-warning pl-3 text-body-sm italic">
                {item.highlightedText}
              </blockquote>
            ) : null}
            {item.note ? <Text size="sm" className="mt-1">{item.note}</Text> : null}
            <Link
              to={`/learn/lessons/${item.lessonId}`}
              className="mt-1 inline-block text-body-sm text-primary hover:underline"
            >
              Open lesson
            </Link>
          </div>
          <div className="flex shrink-0 gap-1 opacity-100 transition-opacity sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => void togglePin.mutateAsync(item.id)}
              aria-label={item.isPinned ? 'Unpin bookmark' : 'Pin bookmark'}
            >
              <Pin className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => void deleteBookmark.mutateAsync(item.id)}
              aria-label="Delete bookmark"
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}

export function HighlightsPanel({ highlights }: { highlights: NoteHighlightItem[] }) {
  const deleteHighlight = useDeleteHighlight();

  if (highlights.length === 0) {
    return (
      <Text size="sm" className="text-foreground-muted">
        Select text in notes and click &quot;Highlight selection&quot; to save highlights.
      </Text>
    );
  }

  return (
    <div className="space-y-2">
      {highlights.map((item) => (
        <div
          key={item.id}
          className="group flex items-start justify-between gap-2 rounded-lv border p-3"
          style={{ borderLeftWidth: 4, borderLeftColor: highlightColor(item.color) }}
        >
          <div>
            <div className="flex items-center gap-2">
              <Highlighter className="h-4 w-4 text-warning" />
              <Text size="sm" className="text-foreground-muted">
                {item.lessonTitle}
              </Text>
            </div>
            <Text className="mt-1 font-medium">&ldquo;{item.selectedText}&rdquo;</Text>
            {item.context ? <Text size="sm" className="mt-1 text-foreground-muted">{item.context}</Text> : null}
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            className="opacity-100 transition-opacity focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
            onClick={() => void deleteHighlight.mutateAsync(item.id)}
            aria-label="Delete highlight"
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      ))}
    </div>
  );
}

function highlightColor(color: string): string {
  const map: Record<string, string> = {
    yellow: '#facc15',
    green: '#4ade80',
    blue: '#60a5fa',
    pink: '#f472b6',
  };
  return map[color] ?? map.yellow!;
}

export function NotesSearchBar({
  onSearch,
}: {
  onSearch: (q: string) => void;
}) {
  const [q, setQ] = useState('');
  return (
    <div className="flex gap-2">
      <Input
        placeholder="Search notes..."
        aria-label="Search notes"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && onSearch(q)}
        className="flex-1"
      />
      <Button variant="outline" onClick={() => onSearch(q)}>
        Search
      </Button>
    </div>
  );
}
