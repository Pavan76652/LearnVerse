import { useState } from 'react';
import {
  Card,
  CardContent,
  Input,
  Skeleton,
  Text,
} from '@learnverse/ui';
import type { UserNoteItem } from '@learnverse/types';
import { FileText, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { NotesLayout, PageHeader } from '../../../layouts';
import { useNotes, useSearchNotes } from '../../notes-revision/hooks/use-notes-revision';
import { PageErrorState } from '../../app-shell/PageStates';

export function NotesPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const notesQuery = useNotes();
  const searchResults = useSearchNotes(searchQuery);

  const isSearching = searchQuery.length >= 2;
  const notes: UserNoteItem[] = isSearching
    ? (searchResults.data ?? [])
    : (notesQuery.data ?? []);

  const isLoading = isSearching ? searchResults.isLoading : notesQuery.isLoading;

  return (
    <NotesLayout
      header={
        <PageHeader
          title="Notes"
          description="All your study notes in one place — search, review, and jump back to lessons."
        />
      }
      toolbar={
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted" />
          <Input
            aria-label="Search notes"
            placeholder="Search notes (min 2 characters)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      }
    >
      {(isSearching ? searchResults.isError : notesQuery.isError) ? (
        <PageErrorState
          title="Could not load notes"
          message="We could not load your notes. Check your connection and try again."
          onRetry={() => void (isSearching ? searchResults.refetch() : notesQuery.refetch())}
        />
      ) : isLoading ? (
        <div className="space-y-3" role="status" aria-label="Loading notes">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} height={96} className="rounded-lv" />
          ))}
        </div>
      ) : notes.length === 0 ? (
        <Card className="border-border bg-surface">
          <CardContent className="flex flex-col items-center py-12 text-center">
            <FileText className="mb-4 h-12 w-12 text-foreground-muted" />
            <Text className="font-medium">
              {isSearching ? 'No notes match your search' : 'No notes yet'}
            </Text>
            <Text size="sm" className="mt-1 text-foreground-muted">
              {isSearching
                ? 'Try different keywords'
                : 'Take notes while studying lessons to see them here'}
            </Text>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {notes.map((note) => (
            <NoteListItem key={note.id} note={note} />
          ))}
        </div>
      )}
    </NotesLayout>
  );
}

function NoteListItem({ note }: { note: UserNoteItem }) {
  return (
    <Card className="border-border bg-surface">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <Text className="font-medium">{note.title}</Text>
            <Text size="sm" className="mt-1 text-foreground-muted">
              {[note.courseTitle, note.lessonTitle].filter(Boolean).join(' · ')}
              {note.isRevision ? ' · Revision' : ''}
            </Text>
            <Text size="sm" className="mt-2 line-clamp-3 whitespace-pre-wrap text-foreground-secondary">
              {note.content}
            </Text>
            {note.lessonId ? (
              <Link
                to={`/learn/lessons/${note.lessonId}`}
                className="mt-2 inline-block text-body-sm text-primary hover:underline"
              >
                Open lesson →
              </Link>
            ) : null}
          </div>
          {note.isPinned ? (
            <span className="shrink-0 text-caption text-primary">Pinned</span>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
