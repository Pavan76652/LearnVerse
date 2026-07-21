import { SECTION_REGISTRY, type LessonSectionRecord } from '@learnverse/content-engine';
import { Badge, Button, Tabs, TabsContent, TabsList, TabsTrigger, Text, cn } from '@learnverse/ui';
import {
  CheckCircle2,
  BookOpen,
  ChevronRight,
  Code2,
  Laptop,
  Lightbulb,
  Moon,
  PanelLeft,
  Smartphone,
  Sun,
  Tablet,
  Trophy,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { LessonLayout } from '../../../layouts';
import { ContentEngineRenderer } from '../../content-engine/components/ContentEngineRenderer';
import { LessonHero } from '../../course-engine/components/LessonHero';
import { LessonStoryMode } from '../../course-engine/components/LessonStoryMode';
import {
  ProcessInfographic,
  PyCharacter,
} from '../../course-engine/components/lesson-illustrations';

export type PreviewDevice = 'desktop' | 'tablet' | 'mobile';
export type PreviewAppearance = 'light' | 'dark';

const DEVICE_WIDTH: Record<PreviewDevice, number | '100%'> = {
  desktop: '100%',
  tablet: 768,
  mobile: 390,
};

function PreviewFrame({
  device,
  appearance,
  children,
}: {
  device: PreviewDevice;
  appearance: PreviewAppearance;
  children: ReactNode;
}) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [mountNode, setMountNode] = useState<HTMLElement | null>(null);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const doc = frame.contentDocument;
    if (!doc) return;
    doc.open();
    doc.write('<!doctype html><html><head></head><body><div id="lesson-preview-root"></div></body></html>');
    doc.close();
    document.head
      .querySelectorAll('style, link[rel="stylesheet"], link[rel="preconnect"], link[rel="preload"]')
      .forEach((node) => doc.head.appendChild(node.cloneNode(true)));
    doc.body.className = 'm-0 min-h-screen bg-background text-foreground antialiased';
    setMountNode(doc.getElementById('lesson-preview-root'));
  }, []);

  useEffect(() => {
    const root = frameRef.current?.contentDocument?.documentElement;
    if (!root) return;
    root.dataset.theme = appearance;
    root.classList.toggle('dark', appearance === 'dark');
    root.style.colorScheme = appearance;
  }, [appearance, mountNode]);

  return (
    <iframe
      ref={frameRef}
      title={`${device} lesson preview`}
      className="h-full rounded-xl border-0 bg-background shadow-lv-xl"
      style={{ width: DEVICE_WIDTH[device], maxWidth: '100%' }}
    >
      {mountNode ? createPortal(children, mountNode) : null}
    </iframe>
  );
}

function StudentLessonPreview({
  title,
  summary,
  estimatedMinutes,
  sections,
  courseId,
  lessonId,
}: {
  title: string;
  summary: string;
  estimatedMinutes: number;
  sections: LessonSectionRecord[];
  courseId: string;
  lessonId: string;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const visibleSections = sections.filter((section) => section.blocks.length > 0);
  const sidebar = (
    <div
      className={cn(
        'sticky top-14 hidden h-[calc(100vh-3.5rem)] shrink-0 flex-col border-r border-border bg-surface transition-[width] lg:flex',
        sidebarOpen ? 'w-72' : 'w-12',
      )}
    >
      <div className="flex items-center justify-between border-b border-border p-2">
        {sidebarOpen ? <Text className="truncate px-2 text-sm font-semibold">Course outline</Text> : null}
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => setSidebarOpen((open) => !open)}
          aria-label="Toggle lesson sidebar"
        >
          <PanelLeft className="h-4 w-4" />
        </Button>
      </div>
      {sidebarOpen ? (
        <nav className="flex-1 overflow-y-auto p-3" aria-label="Lesson sections">
          <Text size="label" className="mb-2 px-2 text-foreground-muted">Current lesson</Text>
          <div className="rounded-lg bg-primary/10 px-2 py-2 text-sm font-medium text-primary">{title}</div>
          <div className="mt-4 space-y-1">
            {sections.map((section) => (
              <a
                key={section.id}
                href={`#preview-section-${section.id}`}
                className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-foreground-secondary hover:bg-background-subtle"
              >
                <ChevronRight className="h-3 w-3" />
                {section.title || SECTION_REGISTRY[section.type].label}
              </a>
            ))}
          </div>
        </nav>
      ) : null}
    </div>
  );

  const stickyHeader = (
    <>
      <div className="flex h-14 items-center justify-between gap-3 px-4 sm:px-6">
        <div className="min-w-0">
          <Text size="sm" className="truncate font-medium">{title}</Text>
          <Text size="caption" className="text-foreground-muted">
            {visibleSections.length} sections · {estimatedMinutes || 0} min
          </Text>
        </div>
        <Button size="sm" disabled>
          Next lesson <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
      <div className="h-1 w-full bg-background-subtle">
        <div className="h-full w-1/4 bg-gradient-to-r from-sky-500 to-emerald-500" />
      </div>
    </>
  );
  const tutorAside = (
    <>
      <div className="mb-3 flex items-center gap-2 px-2 pt-1">
        <PyCharacter className="h-12 w-12 shrink-0" />
        <div>
          <Text size="label" className="text-foreground-muted">AI Tutor</Text>
          <Text size="sm" className="text-foreground-secondary">Py is here to help</Text>
        </div>
      </div>
      <div className="space-y-2 rounded-2xl bg-background-subtle p-3">
        <Text size="sm" className="font-medium">Lesson tutor</Text>
        <Text size="sm" className="text-foreground-secondary">
          Ask questions and get explanations while learning.
        </Text>
        <Button className="w-full" size="sm" disabled>Ask Py</Button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="flex h-14 items-center justify-between border-b border-border bg-surface px-4 sm:px-6">
        <div className="flex items-center gap-2 font-bold">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">L</span>
          <span>LearnVerse</span>
        </div>
        <Badge variant="outline">Learning</Badge>
      </div>
      <LessonLayout sidebar={sidebar} stickyHeader={stickyHeader} aside={tutorAside}>
        <LessonHero
          title={title}
          summary={summary}
          estimatedMinutes={estimatedMinutes}
          progressPct={25}
          previewMode
        />
        <Tabs defaultValue="content">
          <TabsList className="flex flex-wrap">
            <TabsTrigger value="content">Content</TabsTrigger>
            <TabsTrigger value="notes" disabled>Notes</TabsTrigger>
            <TabsTrigger value="revision" disabled>Revision</TabsTrigger>
            <TabsTrigger value="bookmarks" disabled>Bookmarks</TabsTrigger>
          </TabsList>
          <TabsContent value="content" className="space-y-6">
            <LessonStoryMode
              lessonTitle={title}
              topics={sections.map((section) => section.title || SECTION_REGISTRY[section.type].label)}
            />
            <div className="rounded-2xl border border-border/60 bg-surface/70 p-5 shadow-sm backdrop-blur-xl sm:p-6">
              <Text size="label" className="mb-5 block text-foreground-muted">How this lesson works</Text>
              <ProcessInfographic
                steps={[
                  { icon: <BookOpen className="h-5 w-5" />, title: 'Story', caption: 'Meet the idea in real life' },
                  { icon: <Lightbulb className="h-5 w-5" />, title: 'Learn', caption: 'Understand the concept' },
                  { icon: <Code2 className="h-5 w-5" />, title: 'Practice', caption: 'Try it yourself' },
                  { icon: <Trophy className="h-5 w-5" />, title: 'Master', caption: 'Review and move on' },
                ]}
              />
            </div>
            {visibleSections.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border p-10 text-center">
                <Text className="font-semibold">Nothing to preview yet</Text>
                <Text size="sm" className="mt-1 text-foreground-muted">Add content blocks in the builder.</Text>
              </div>
            ) : (
              visibleSections.map((section) => (
                <section
                  key={section.id}
                  id={`preview-section-${section.id}`}
                  className="scroll-mt-24 space-y-4"
                >
                  {(section.title || section.description) ? (
                    <header>
                      <h2 className="text-h4 font-semibold tracking-tight">
                        {section.title || SECTION_REGISTRY[section.type].label}
                      </h2>
                      {section.description ? (
                        <Text className="mt-1 text-foreground-secondary">{section.description}</Text>
                      ) : null}
                    </header>
                  ) : null}
                  <ContentEngineRenderer
                    blocks={section.blocks}
                    courseId={courseId}
                    lessonId={lessonId}
                  />
                </section>
              ))
            )}
          </TabsContent>
        </Tabs>
      </LessonLayout>
    </div>
  );
}

export interface LessonPreviewModeProps {
  open: boolean;
  onClose: () => void;
  title: string;
  summary: string;
  estimatedMinutes: number;
  sections: LessonSectionRecord[];
  courseId: string;
  lessonId: string;
}

/** Isolated, breakpoint-accurate live preview of unsaved lesson builder state. */
export function LessonPreviewMode({
  open,
  onClose,
  title,
  summary,
  estimatedMinutes,
  sections,
  courseId,
  lessonId,
}: LessonPreviewModeProps) {
  const [device, setDevice] = useState<PreviewDevice>('desktop');
  const [appearance, setAppearance] = useState<PreviewAppearance>('light');
  const deviceOptions = useMemo(
    () => [
      { value: 'desktop' as const, label: 'Desktop', icon: Laptop },
      { value: 'tablet' as const, label: 'Tablet', icon: Tablet },
      { value: 'mobile' as const, label: 'Mobile', icon: Smartphone },
    ],
    [],
  );

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [onClose, open]);

  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-[100] flex flex-col bg-[#111318]" role="dialog" aria-modal="true" aria-label="Lesson preview mode">
      <div className="flex min-h-16 flex-wrap items-center gap-3 border-b border-white/10 bg-[#181b21] px-4 py-2 text-white">
        <div className="mr-auto min-w-0">
          <div className="flex items-center gap-2">
            <Text className="truncate font-semibold text-white">Preview Mode</Text>
            <Badge variant="success" className="gap-1">
              <CheckCircle2 className="h-3 w-3" /> Live draft
            </Badge>
          </div>
          <Text size="caption" className="text-white/60">Changes are previewed locally and are not published.</Text>
        </div>
        <div className="flex rounded-lg border border-white/10 bg-white/5 p-1">
          {deviceOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setDevice(option.value)}
              className={cn(
                'flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-caption font-medium transition-colors',
                device === option.value ? 'bg-white text-[#111318]' : 'text-white/70 hover:text-white',
              )}
              aria-pressed={device === option.value}
            >
              <option.icon className="h-4 w-4" /> <span className="hidden sm:inline">{option.label}</span>
            </button>
          ))}
        </div>
        <div className="flex rounded-lg border border-white/10 bg-white/5 p-1">
          {(['light', 'dark'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setAppearance(mode)}
              className={cn(
                'flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-caption font-medium capitalize transition-colors',
                appearance === mode ? 'bg-white text-[#111318]' : 'text-white/70 hover:text-white',
              )}
              aria-pressed={appearance === mode}
            >
              {mode === 'light' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              <span className="hidden sm:inline">{mode}</span>
            </button>
          ))}
        </div>
        <Button variant="ghost" size="icon-sm" onClick={onClose} className="text-white hover:bg-white/10" aria-label="Close preview">
          <X className="h-5 w-5" />
        </Button>
      </div>
      <div className="flex min-h-0 flex-1 justify-center overflow-hidden p-3 sm:p-5">
        <PreviewFrame device={device} appearance={appearance}>
          <StudentLessonPreview
            title={title}
            summary={summary}
            estimatedMinutes={estimatedMinutes}
            sections={sections}
            courseId={courseId}
            lessonId={lessonId}
          />
        </PreviewFrame>
      </div>
    </div>,
    document.body,
  );
}
