import { useState } from 'react';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Container,
  Heading,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
  toast,
} from '@learnverse/ui';
import type { UserNoteItem } from '@learnverse/types';
import { Download } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getApiErrorMessage } from '../../../lib/api-client';
import { PageErrorState, PageLoadingState } from '../../app-shell/PageStates';
import { BookmarksPanel, HighlightsPanel, NotesSearchBar } from '../components/BookmarksPanel';
import { FlashcardStudyPanel } from '../components/FlashcardStudyPanel';
import { NotesEditor } from '../components/NotesEditor';
import { RemindersPanel, RevisionHubStats } from '../components/RemindersPanel';
import { useExportNotes, useRevisionHub, useSearchNotes } from '../hooks/use-notes-revision';

export function RevisionHubPage() {
  const { data, isLoading, isError, refetch } = useRevisionHub();
  const exportNotes = useExportNotes();
  const [searchQuery, setSearchQuery] = useState('');
  const searchResults = useSearchNotes(searchQuery);

  const handleExport = async () => {
    try {
      const result = await exportNotes.mutateAsync();
      const blob = new Blob([result.content], { type: 'text/markdown' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = result.filename;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(`Exported ${result.noteCount} notes`);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  if (isLoading) {
    return <PageLoadingState label="Loading revision hub…" />;
  }

  if (isError || !data) {
    return (
      <PageErrorState
        title="Revision hub unavailable"
        message="We could not load your notes and revision tools. Try again in a moment."
        onRetry={() => void refetch()}
      />
    );
  }

  const displayNotes: UserNoteItem[] =
    searchQuery.length >= 2 ? (searchResults.data ?? []) : data.recentNotes;

  return (
    <>
      <Container className="space-y-6 py-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Heading level={1}>Notes & Revision</Heading>
            <Text className="mt-1 text-foreground-muted">
              Your personal study hub — notes, bookmarks, flashcards, and revision reminders.
            </Text>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" leftIcon={<Download className="h-4 w-4" />} onClick={() => void handleExport()}>
              Export notes
            </Button>
            <Link to="/dashboard">
              <Button variant="outline">Dashboard</Button>
            </Link>
          </div>
        </div>

        <RevisionHubStats stats={data.stats} />

        {data.dueReminders.length > 0 ? (
          <Card className="border-warning">
            <CardHeader>
              <CardTitle>Due reminders ({data.dueReminders.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <RemindersPanel reminders={data.dueReminders} />
            </CardContent>
          </Card>
        ) : null}

        <Tabs defaultValue="revision">
          <TabsList className="flex flex-wrap">
            <TabsTrigger value="revision">Revision list</TabsTrigger>
            <TabsTrigger value="notes">Notes</TabsTrigger>
            <TabsTrigger value="bookmarks">Bookmarks</TabsTrigger>
            <TabsTrigger value="highlights">Highlights</TabsTrigger>
            <TabsTrigger value="flashcards">Flashcards ({data.dueFlashcardCount})</TabsTrigger>
            <TabsTrigger value="reminders">Reminders</TabsTrigger>
          </TabsList>

          <TabsContent value="revision" className="space-y-4">
            <div className="grid gap-4 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Revision notes</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {data.revisionNotes.length === 0 ? (
                    <Text size="sm" className="text-foreground-muted">
                      No revision notes yet.
                    </Text>
                  ) : (
                    data.revisionNotes.map((note) => (
                      <NoteCard key={note.id} note={note} />
                    ))
                  )}
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Recent sessions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {data.revisionSessions.length === 0 ? (
                    <Text size="sm" className="text-foreground-muted">
                      Start a revision session from any lesson.
                    </Text>
                  ) : (
                    data.revisionSessions.map((s) => (
                      <div key={s.id} className="rounded-lv border p-3 text-body-sm">
                        <Text className="font-medium">{s.lessonTitle ?? s.courseTitle}</Text>
                        <Text size="sm" className="text-foreground-muted">
                          {Math.round(s.durationSeconds / 60)} min ·{' '}
                          {new Date(s.startedAt).toLocaleString()}
                        </Text>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </div>
            {data.pinnedNotes.length > 0 ? (
              <Card>
                <CardHeader>
                  <CardTitle>Pinned notes</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {data.pinnedNotes.map((note) => (
                    <NoteCard key={note.id} note={note} />
                  ))}
                </CardContent>
              </Card>
            ) : null}
          </TabsContent>

          <TabsContent value="notes" className="space-y-4">
            <NotesSearchBar onSearch={setSearchQuery} />
            <Card>
              <CardHeader>
                <CardTitle>New note</CardTitle>
              </CardHeader>
              <CardContent>
                <NotesEditor onSaved={() => void refetch()} />
              </CardContent>
            </Card>
            <div className="space-y-2">
              {displayNotes.map((note) => (
                <Card key={note.id}>
                  <CardContent className="pt-4">
                    <NoteCard note={note} />
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="bookmarks">
            <BookmarksPanel bookmarks={data.bookmarks} />
          </TabsContent>

          <TabsContent value="highlights">
            <HighlightsPanel highlights={data.highlights} />
          </TabsContent>

          <TabsContent value="flashcards">
            <FlashcardStudyPanel cards={data.dueFlashcards} />
          </TabsContent>

          <TabsContent value="reminders">
            <RemindersPanel reminders={data.reminders} />
          </TabsContent>
        </Tabs>
      </Container>
    </>
  );
}

function NoteCard({ note }: { note: UserNoteItem }) {
  return (
    <div className="rounded-lv border p-3">
      <div className="flex items-center justify-between gap-2">
        <Text className="font-medium">{note.title}</Text>
        {note.isPinned ? (
          <span className="text-caption text-primary">Pinned</span>
        ) : null}
      </div>
      <Text size="sm" className="text-foreground-muted">
        {[note.courseTitle, note.lessonTitle].filter(Boolean).join(' · ')}
        {note.isRevision ? ' · Revision' : ''}
      </Text>
      <Text size="sm" className="mt-2 line-clamp-3 whitespace-pre-wrap">
        {note.content}
      </Text>
      {note.lessonId ? (
        <Link to={`/learn/lessons/${note.lessonId}`} className="mt-2 inline-block text-body-sm text-primary">
          Open lesson
        </Link>
      ) : null}
    </div>
  );
}
