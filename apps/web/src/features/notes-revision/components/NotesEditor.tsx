import { useRef, useState } from 'react';
import { Button, Input, Text, Textarea, toast } from '@learnverse/ui';
import type { NoteFormat, UserNoteItem } from '@learnverse/types';
import {
  Bold,
  Bookmark,
  Code2,
  FileDown,
  Heading2,
  Highlighter,
  Italic,
  List,
  Pin,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { getApiErrorMessage } from '../../../lib/api-client';
import { RichMarkdown } from '../../content-engine/components/RichMarkdown';
import { createBookmark, createHighlight, summarizeNote } from '../api/notes-revision-api';
import {
  useCreateNote,
  useDeleteNote,
  useTogglePinNote,
  useUpdateNote,
} from '../hooks/use-notes-revision';

interface NotesEditorProps {
  lessonId?: string;
  courseId?: string;
  initialNote?: UserNoteItem | null;
  isRevision?: boolean;
  onSaved?: () => void;
}

export function NotesEditor({
  lessonId,
  courseId,
  initialNote,
  isRevision = false,
  onSaved,
}: NotesEditorProps) {
  const [title, setTitle] = useState(initialNote?.title ?? (isRevision ? 'Revision Notes' : 'Lesson Notes'));
  const [content, setContent] = useState(initialNote?.content ?? '');
  const [format, setFormat] = useState<NoteFormat>(initialNote?.format ?? 'markdown');
  const [preview, setPreview] = useState(false);
  const [tags, setTags] = useState(initialNote?.tags.join(', ') ?? '');
  const [selection, setSelection] = useState({ start: 0, end: 0 });
  const [aiSummary, setAiSummary] = useState('');
  const [isSummarizing, setIsSummarizing] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const printRef = useRef<HTMLDivElement | null>(null);

  const createNote = useCreateNote();
  const updateNote = useUpdateNote();
  const deleteNote = useDeleteNote();
  const togglePin = useTogglePinNote();

  const handleSave = async () => {
    try {
      const tagList = tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      if (initialNote) {
        await updateNote.mutateAsync({
          noteId: initialNote.id,
          input: { title, content, format, tags: tagList, isRevision },
        });
      } else {
        await createNote.mutateAsync({
          lessonId,
          courseId,
          title,
          content,
          format,
          tags: tagList,
          isRevision,
          isPrivate: true,
        });
      }
      toast.success('Note saved');
      onSaved?.();
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  const selectedText =
    selection.end > selection.start
      ? content.slice(selection.start, selection.end).trim()
      : '';

  const handleHighlight = async () => {
    const browserSelection = window.getSelection()?.toString().trim() ?? '';
    const text = selectedText || browserSelection;
    if (!text) {
      toast.error('Select text in your note first');
      return;
    }
    if (!lessonId) {
      toast.error('Highlights require lesson context');
      return;
    }
    try {
      await createHighlight({
        lessonId,
        noteId: initialNote?.id,
        selectedText: text,
        context: title,
      });
      toast.success('Text highlighted');
      onSaved?.();
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  const handleBookmark = async () => {
    if (!lessonId) return;
    try {
      await createBookmark({
        lessonId,
        note: `Saved from Student Notes: ${title}`,
        highlightedText: selectedText || undefined,
      });
      toast.success(selectedText ? 'Selection bookmarked' : 'Lesson bookmarked');
      onSaved?.();
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  const handleSummary = async () => {
    if (!content.trim()) {
      toast.error('Write some notes before generating a summary');
      return;
    }
    setIsSummarizing(true);
    try {
      const result = await summarizeNote({ title, content, courseId, lessonId });
      setAiSummary(result.summary);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setIsSummarizing(false);
    }
  };

  const applyMarkdown = (before: string, after = before, placeholder = 'text') => {
    const start = textareaRef.current?.selectionStart ?? selection.start;
    const end = textareaRef.current?.selectionEnd ?? selection.end;
    const current = content.slice(start, end) || placeholder;
    const next = `${content.slice(0, start)}${before}${current}${after}${content.slice(end)}`;
    const nextStart = start + before.length;
    const nextEnd = nextStart + current.length;
    setContent(next);
    setSelection({ start: nextStart, end: nextEnd });
    window.setTimeout(() => {
      textareaRef.current?.focus();
      textareaRef.current?.setSelectionRange(nextStart, nextEnd);
    }, 0);
  };

  const useSummary = () => {
    if (!aiSummary) return;
    setContent((current) => `${current.trim()}\n\n## AI Summary\n\n${aiSummary}\n`);
    setAiSummary('');
    setPreview(false);
  };

  const handleExportPdf = () => {
    const popup = window.open('', '_blank', 'width=900,height=700');
    if (!popup) {
      toast.error('Allow pop-ups to export this note as PDF');
      return;
    }
    popup.opener = null;

    const doc = popup.document;
    doc.title = `${title || 'Student Notes'} — LearnVerse`;
    const style = doc.createElement('style');
    style.textContent = `
      @page { margin: 18mm; }
      body { color: #172033; font: 15px/1.65 Inter, ui-sans-serif, system-ui, sans-serif; margin: 0; }
      header { border-bottom: 2px solid #6366f1; margin-bottom: 24px; padding-bottom: 14px; }
      h1 { font-size: 28px; margin: 0; } h2 { margin-top: 24px; }
      pre { background: #f1f5f9; border-radius: 8px; overflow-wrap: anywhere; padding: 12px; white-space: pre-wrap; }
      code { font-family: ui-monospace, monospace; } table { border-collapse: collapse; width: 100%; }
      th, td { border: 1px solid #cbd5e1; padding: 8px; text-align: left; }
      a { color: #4f46e5; } .meta { color: #64748b; font-size: 12px; margin-top: 5px; }
      @media print { button { display: none !important; } }
    `;
    doc.head.append(style);
    const header = doc.createElement('header');
    const heading = doc.createElement('h1');
    heading.textContent = title || 'Student Notes';
    const meta = doc.createElement('div');
    meta.className = 'meta';
    meta.textContent = `LearnVerse Student Notes · ${new Date().toLocaleDateString()}`;
    header.append(heading, meta);
    doc.body.append(header);
    if (printRef.current) {
      const printable = printRef.current.cloneNode(true) as HTMLElement;
      printable.className = '';
      doc.body.append(printable);
    }
    popup.focus();
    window.setTimeout(() => popup.print(), 250);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <Text className="font-semibold">Student Notes</Text>
          <Text size="sm" className="text-foreground-muted">
            Write in Markdown, highlight ideas, and build your revision summary.
          </Text>
        </div>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => void handleSummary()}
            disabled={isSummarizing || !content.trim()}
            leftIcon={<Sparkles className="h-4 w-4" />}
          >
            {isSummarizing ? 'Summarizing…' : 'AI Summary'}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={handleExportPdf}
            disabled={!content.trim()}
            leftIcon={<FileDown className="h-4 w-4" />}
          >
            Export PDF
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} className="flex-1" />
        <label className="block text-body-sm">
          Format
          <select
            className="mt-1 block rounded-lv border border-border bg-surface px-3 py-2"
            value={format}
            onChange={(e) => setFormat(e.target.value as NoteFormat)}
          >
            <option value="markdown">Markdown</option>
            <option value="rich_text">Rich text</option>
          </select>
        </label>
      </div>

      <Input
        label="Tags (comma-separated)"
        value={tags}
        onChange={(e) => setTags(e.target.value)}
        placeholder="algebra, exam-prep"
      />

      {format === 'markdown' && !preview ? (
        <div className="flex flex-wrap items-center gap-1 rounded-t-lv border border-b-0 border-border bg-background-subtle p-1.5">
          {[
            { label: 'Bold', icon: Bold, run: () => applyMarkdown('**', '**', 'bold text') },
            { label: 'Italic', icon: Italic, run: () => applyMarkdown('_', '_', 'italic text') },
            { label: 'Heading', icon: Heading2, run: () => applyMarkdown('## ', '', 'Heading') },
            { label: 'List', icon: List, run: () => applyMarkdown('- ', '', 'List item') },
            { label: 'Inline code', icon: Code2, run: () => applyMarkdown('`', '`', 'code') },
          ].map(({ label, icon: Icon, run }) => (
            <Button key={label} type="button" variant="ghost" size="icon-sm" onClick={run} aria-label={label}>
              <Icon className="h-4 w-4" />
            </Button>
          ))}
          <Text size="sm" className="ml-1 text-foreground-muted">
            Markdown
          </Text>
        </div>
      ) : null}

      {preview ? (
        <div className="min-h-[220px] rounded-lv border border-border bg-surface p-5">
          <RichMarkdown content={content} />
        </div>
      ) : (
        <Textarea
          ref={textareaRef}
          label={format === 'markdown' ? 'Markdown content' : 'Rich text content'}
          rows={12}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onSelect={(e) =>
            setSelection({
              start: e.currentTarget.selectionStart,
              end: e.currentTarget.selectionEnd,
            })
          }
          className={format === 'markdown' ? 'rounded-t-none font-mono' : undefined}
        />
      )}

      <div className="flex flex-wrap gap-2">
        <Button onClick={() => void handleSave()} disabled={createNote.isPending || updateNote.isPending}>
          Save
        </Button>
        <Button variant="outline" onClick={() => setPreview((p) => !p)}>
          {preview ? 'Edit' : 'Preview'}
        </Button>
        {lessonId ? (
          <>
            <Button
              variant="outline"
              onClick={() => void handleHighlight()}
              leftIcon={<Highlighter className="h-4 w-4" />}
            >
              Highlight
            </Button>
            <Button
              variant="outline"
              onClick={() => void handleBookmark()}
              leftIcon={<Bookmark className="h-4 w-4" />}
            >
              Bookmark
            </Button>
          </>
        ) : null}
        {initialNote ? (
          <>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => {
                void togglePin
                  .mutateAsync(initialNote.id)
                  .then(() => toast.success(initialNote.isPinned ? 'Note unpinned' : 'Note pinned'))
                  .catch((error) => toast.error(getApiErrorMessage(error)));
              }}
              aria-label={initialNote.isPinned ? 'Unpin note' : 'Pin note'}
            >
              <Pin className={`h-4 w-4 ${initialNote.isPinned ? 'fill-primary text-primary' : ''}`} />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => {
                void deleteNote
                  .mutateAsync(initialNote.id)
                  .then(() => toast.success('Note deleted'))
                  .catch((error) => toast.error(getApiErrorMessage(error)));
              }}
              aria-label="Delete note"
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </>
        ) : null}
      </div>

      {aiSummary ? (
        <div className="rounded-lv-lg border border-violet-500/25 bg-gradient-to-br from-violet-500/10 to-sky-500/5 p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-violet-500" />
              <Text className="font-semibold">AI Summary</Text>
            </div>
            <Button size="sm" variant="outline" onClick={useSummary}>
              Add to notes
            </Button>
          </div>
          <RichMarkdown content={aiSummary} />
        </div>
      ) : null}

      <div ref={printRef} className="hidden">
        <RichMarkdown content={content} />
      </div>

      {initialNote?.isPrivate ? (
        <Text size="sm" className="text-foreground-muted">
          Private note — only visible to you
        </Text>
      ) : null}
    </div>
  );
}
