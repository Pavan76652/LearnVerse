import {
  SECTION_REGISTRY,
  isBlockAllowedInSection,
  type ContentBlockRecord,
  type ContentBlockType,
  type LessonSectionRecord,
  type LessonSectionType,
} from '@learnverse/content-engine';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Modal,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
  Textarea,
  toast,
} from '@learnverse/ui';
import {
  Check,
  Copy,
  Eye,
  FileEdit,
  Save,
  Send,
  Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getApiErrorMessage } from '../../../lib/api-client';
import { PageErrorState, PageLoadingState } from '../../app-shell/PageStates';
import {
  assignBlockToSection,
  createLessonSection,
  deleteLessonSection,
  listLessonSections,
  publishTopicBlocks,
  reorderLessonSections,
  saveTopicBlocks,
  scaffoldLessonSections,
  updateLessonSection,
} from '../../content-engine/api/content-engine-api';
import {
  deleteLesson,
  duplicateLesson,
  updateLesson,
} from '../../course-engine/api/courses-api';
import {
  useLessonBuilder,
  useLessonVersions,
  usePublishLesson,
  useRestoreLessonVersion,
  useUnpublishLesson,
} from '../hooks/use-cms';
import { createDefaultBlock } from '../lib/block-utils';
import { BlockEditor } from './BlockEditor';
import { BlockPalette } from './BlockPalette';
import { DraggableBlockList } from './DraggableBlockList';
import { LessonPreviewMode } from './LessonPreviewMode';
import { SectionPalette } from './SectionPalette';
import { SectionBuilder } from './SectionBuilder';

export interface LessonBuilderProps {
  courseId: string;
  lessonId: string;
}

type LessonMetadata = {
  title: string;
  slug: string;
  summary: string;
  estimatedMinutes: number;
};

function normalizeSections(sections: LessonSectionRecord[]): LessonSectionRecord[] {
  return [...sections]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((section, index) => ({
      ...section,
      sortOrder: index,
      blocks: [...section.blocks]
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((block, blockIndex) => ({ ...block, sortOrder: blockIndex })),
    }));
}

export function LessonBuilder({ courseId, lessonId }: LessonBuilderProps) {
  const navigate = useNavigate();
  const { data, isLoading, isError, refetch } = useLessonBuilder(lessonId);
  const publish = usePublishLesson(lessonId);
  const unpublish = useUnpublishLesson(lessonId);
  const versionsQuery = useLessonVersions(lessonId);
  const restoreVersion = useRestoreLessonVersion(lessonId);

  const [sections, setSections] = useState<LessonSectionRecord[]>([]);
  const [selectedSectionId, setSelectedSectionId] = useState<string>();
  const [selectedBlockId, setSelectedBlockId] = useState<string>();
  const [metadata, setMetadata] = useState<LessonMetadata>({
    title: '',
    slug: '',
    summary: '',
    estimatedMinutes: 0,
  });
  const [sectionsLoading, setSectionsLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [deleteSectionTarget, setDeleteSectionTarget] = useState<LessonSectionRecord | null>(null);
  const [deleteLessonOpen, setDeleteLessonOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const primaryTopicId = data?.lesson.topics[0]?.id;
  useEffect(() => {
    if (!data) return;
    setMetadata({
      title: data.lesson.title,
      slug: data.lesson.slug,
      summary: data.lesson.summary ?? '',
      estimatedMinutes: data.lesson.estimatedMinutes,
    });
  }, [data]);

  useEffect(() => {
    let active = true;
    setSectionsLoading(true);
    void listLessonSections(lessonId)
      .then(async (result) => {
        const next = result.sections.length
          ? result.sections
          : (await scaffoldLessonSections(lessonId)).sections;
        if (!active) return;
        const normalized = normalizeSections(next);
        setSections(normalized);
        setSelectedSectionId((current) => current ?? normalized[0]?.id);
      })
      .catch((error) => toast.error(getApiErrorMessage(error)))
      .finally(() => active && setSectionsLoading(false));
    return () => {
      active = false;
    };
  }, [lessonId]);

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  const selectedSection = useMemo(
    () => sections.find((section) => section.id === selectedSectionId) ?? null,
    [sections, selectedSectionId],
  );
  const selectedBlock = useMemo(
    () => selectedSection?.blocks.find((block) => block.id === selectedBlockId) ?? null,
    [selectedBlockId, selectedSection],
  );
  const patchSection = (
    sectionId: string,
    patch: Partial<LessonSectionRecord>,
  ) => {
    setSections((current) =>
      current.map((section) => (section.id === sectionId ? { ...section, ...patch } : section)),
    );
    setDirty(true);
  };

  const handleAddSection = async (type: LessonSectionType) => {
    try {
      const section = await createLessonSection({
        lessonId,
        type,
        sortOrder: sections.length,
      });
      setSections((current) => [...current, section]);
      setSelectedSectionId(section.id);
      setSelectedBlockId(undefined);
      setDirty(true);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  const handleDuplicateSection = async (section: LessonSectionRecord) => {
    if (SECTION_REGISTRY[section.type].unique) {
      toast.message(`${SECTION_REGISTRY[section.type].label} can only appear once per lesson`);
      return;
    }
    try {
      const copy = await createLessonSection({
        lessonId,
        type: section.type,
        title: `${section.title || SECTION_REGISTRY[section.type].label} copy`,
        description: section.description,
        settings: section.settings,
        sortOrder: sections.length,
      });
      copy.blocks = section.blocks.map((block, index) => ({
        ...structuredClone(block),
        id: `temp-${crypto.randomUUID()}`,
        sectionId: copy.id,
        sortOrder: index,
      }));
      setSections((current) => [...current, copy]);
      setSelectedSectionId(copy.id);
      setDirty(true);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  const confirmDeleteSection = async () => {
    if (!deleteSectionTarget) return;
    try {
      await deleteLessonSection(deleteSectionTarget.id);
      setSections((current) =>
        normalizeSections(current.filter((section) => section.id !== deleteSectionTarget.id)),
      );
      if (selectedSectionId === deleteSectionTarget.id) {
        setSelectedSectionId(undefined);
        setSelectedBlockId(undefined);
      }
      setDeleteSectionTarget(null);
      setDirty(true);
      toast.success('Section deleted');
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  const addBlock = (type: ContentBlockType) => {
    if (!selectedSection || !primaryTopicId) return;
    if (!isBlockAllowedInSection(selectedSection.type, type)) {
      toast.error(`${type.replaceAll('_', ' ')} is not supported in this section`);
      return;
    }
    const block = createDefaultBlock(type, selectedSection.blocks.length);
    block.topicId = primaryTopicId;
    block.sectionId = selectedSection.id;
    patchSection(selectedSection.id, { blocks: [...selectedSection.blocks, block] });
    setSelectedBlockId(block.id);
  };

  const saveDocument = async (asDraft: boolean) => {
    if (!primaryTopicId) {
      toast.error('This lesson does not have a content topic.');
      return false;
    }
    if (!metadata.title.trim() || !metadata.slug.trim()) {
      toast.error('Title and slug are required');
      return false;
    }

    setSaving(true);
    try {
      await updateLesson(lessonId, {
        title: metadata.title.trim(),
        slug: metadata.slug.trim(),
        summary: metadata.summary.trim(),
        estimatedMinutes: metadata.estimatedMinutes,
      });

      const orderedSections = normalizeSections(sections);
      const flattened = orderedSections.flatMap((section) => section.blocks);
      const savedBlocks = await saveTopicBlocks(primaryTopicId, flattened);

      let cursor = 0;
      const hydrated = orderedSections.map((section) => {
        const blocks = savedBlocks.slice(cursor, cursor + section.blocks.length);
        cursor += section.blocks.length;
        return { ...section, blocks };
      });

      await reorderLessonSections({
        lessonId,
        items: hydrated.map((section, index) => ({ id: section.id, sortOrder: index })),
      });
      await Promise.all(
        hydrated.map(async (section) => {
          await updateLessonSection(section.id, {
            title: section.title,
            description: section.description,
            settings: section.settings,
            status: asDraft ? 'draft' : 'published',
            sortOrder: section.sortOrder,
          });
          await Promise.all(
            section.blocks.map((block, index) => assignBlockToSection(block.id, section.id, index)),
          );
        }),
      );

      setSections(
        hydrated.map((section) => ({
          ...section,
          status: asDraft ? 'draft' : 'published',
          blocks: section.blocks.map((block) => ({ ...block, sectionId: section.id })),
        })),
      );
      setDirty(false);
      if (asDraft && data?.lesson.publishStatus === 'published') {
        await unpublish.mutateAsync();
      }
      if (!asDraft) {
        await publishTopicBlocks(primaryTopicId);
        await publish.mutateAsync();
      }
      await refetch();
      toast.success(asDraft ? 'Draft saved' : 'Lesson published');
      return true;
    } catch (error) {
      toast.error(getApiErrorMessage(error));
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleDuplicateLesson = async () => {
    try {
      const copy = await duplicateLesson(lessonId);
      toast.success('Lesson duplicated as draft');
      void navigate(`/admin/courses/${courseId}/lessons/${copy.id}/builder`);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  const confirmDeleteLesson = async () => {
    try {
      await deleteLesson(lessonId);
      toast.success('Lesson deleted');
      void navigate('/admin/lessons');
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  if (isError) {
    return (
      <PageErrorState
        title="Could not load lesson builder"
        message="This lesson could not be loaded. Check your connection and try again."
        onRetry={() => void refetch()}
      />
    );
  }

  if (isLoading || !data || sectionsLoading) {
    return <PageLoadingState label="Loading lesson builder…" />;
  }

  return (
    <>
      <div className="space-y-5">
        <header className="sticky top-14 z-20 -mx-4 border-b border-border/70 bg-background/90 px-4 py-3 backdrop-blur-xl sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3">
            <div className="min-w-0 flex-1">
              <Link
                to="/admin/lessons"
                className="lv-focus-ring rounded-md text-caption text-foreground-muted hover:text-primary"
              >
                Lessons / {data.lesson.title}
              </Link>
              <div className="mt-1 flex min-w-0 items-center gap-2">
                <FileEdit className="h-5 w-5 shrink-0 text-primary" aria-hidden />
                <h1 className="truncate text-h4 font-semibold tracking-tight">{metadata.title}</h1>
                <Badge variant={data.lesson.publishStatus === 'published' ? 'success' : 'secondary'}>
                  {data.lesson.publishStatus}
                </Badge>
                {dirty ? (
                  <Badge variant="warning">Unsaved</Badge>
                ) : (
                  <span className="inline-flex items-center gap-1 text-caption text-success">
                    <Check className="h-4 w-4" aria-hidden />
                    <span className="hidden sm:inline">Saved</span>
                  </span>
                )}
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={() => void handleDuplicateLesson()}>
              <Copy className="h-4 w-4" aria-hidden />
              Duplicate
            </Button>
            <Button variant="outline" size="sm" onClick={() => setPreviewOpen(true)}>
              <Eye className="h-4 w-4" aria-hidden />
              Preview
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setDeleteLessonOpen(true)}>
              <Trash2 className="h-4 w-4 text-error" aria-hidden />
              Delete
            </Button>
            <Button
              variant="outline"
              size="sm"
              isLoading={saving}
              onClick={() => void saveDocument(true)}
            >
              <Save className="h-4 w-4" aria-hidden />
              Save draft
            </Button>
            <Button size="sm" isLoading={saving} onClick={() => void saveDocument(false)}>
              <Send className="h-4 w-4" aria-hidden />
              Publish
            </Button>
          </div>
        </header>

        <Tabs defaultValue="builder">
          <TabsList>
            <TabsTrigger value="builder">Builder</TabsTrigger>
            <TabsTrigger value="preview">
              <Eye className="mr-1.5 h-4 w-4" aria-hidden />
              Preview
            </TabsTrigger>
            <TabsTrigger value="versions">Version history</TabsTrigger>
          </TabsList>

          <TabsContent value="builder" className="mt-5">
            <div
              className={
                selectedBlock?.type === 'quiz'
                  ? 'grid gap-5 xl:grid-cols-[220px_minmax(0,1fr)_480px]'
                  : 'grid gap-5 xl:grid-cols-[220px_minmax(0,1fr)_320px]'
              }
            >
              <aside className="order-2 h-fit xl:order-none xl:sticky xl:top-32">
                <Card>
                  <CardContent className="p-3">
                    <SectionPalette
                      existingTypes={sections.map((section) => section.type)}
                      onAdd={(type) => void handleAddSection(type)}
                    />
                  </CardContent>
                </Card>
              </aside>

              <main className="order-1 min-w-0 xl:order-none">
                <Card className="mb-4 border-border/70 bg-surface/70">
                  <CardContent className="grid gap-4 p-4 sm:grid-cols-2">
                    <Input
                      label="Lesson title"
                      value={metadata.title}
                      onChange={(event) => {
                        setMetadata((current) => ({ ...current, title: event.target.value }));
                        setDirty(true);
                      }}
                    />
                    <Input
                      label="Slug"
                      value={metadata.slug}
                      onChange={(event) => {
                        setMetadata((current) => ({ ...current, slug: event.target.value }));
                        setDirty(true);
                      }}
                    />
                    <Textarea
                      label="Short summary"
                      value={metadata.summary}
                      className="sm:col-span-2"
                      onChange={(event) => {
                        setMetadata((current) => ({ ...current, summary: event.target.value }));
                        setDirty(true);
                      }}
                    />
                    <Input
                      label="Estimated minutes"
                      type="number"
                      min={0}
                      value={String(metadata.estimatedMinutes)}
                      onChange={(event) => {
                        setMetadata((current) => ({
                          ...current,
                          estimatedMinutes: Number(event.target.value) || 0,
                        }));
                        setDirty(true);
                      }}
                    />
                  </CardContent>
                </Card>

                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <Text className="font-semibold">Lesson document</Text>
                    <Text size="caption" className="text-foreground-muted">
                      Drag sections to reorder. Select a card to edit its content.
                    </Text>
                  </div>
                  <Badge variant="outline">{sections.length} sections</Badge>
                </div>

                <SectionBuilder
                  sections={sections}
                  expandedSectionId={selectedSectionId}
                  onExpandedSectionChange={(sectionId) => {
                    setSelectedSectionId(sectionId);
                    setSelectedBlockId(undefined);
                  }}
                  onReorder={(next) => {
                    setSections(normalizeSections(next));
                    setDirty(true);
                  }}
                  onDuplicate={(section) => void handleDuplicateSection(section)}
                  onDelete={setDeleteSectionTarget}
                  renderSection={(section) => (
                    <div className="space-y-4">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <Input
                          label="Section title"
                          value={section.title ?? ''}
                          onChange={(event) =>
                            patchSection(section.id, { title: event.target.value })
                          }
                        />
                        <Input
                          label="Description"
                          value={section.description ?? ''}
                          onChange={(event) =>
                            patchSection(section.id, { description: event.target.value })
                          }
                        />
                      </div>
                      <DraggableBlockList
                        blocks={section.blocks}
                        selectedId={selectedBlockId}
                        onSelect={setSelectedBlockId}
                        onReorder={(blocks) => patchSection(section.id, { blocks })}
                        onDelete={(id) => {
                          patchSection(section.id, {
                            blocks: section.blocks.filter((block) => block.id !== id),
                          });
                          if (selectedBlockId === id) setSelectedBlockId(undefined);
                        }}
                        onDuplicate={(id) => {
                          const source = section.blocks.find((block) => block.id === id);
                          if (!source) return;
                          const copy: ContentBlockRecord = {
                            ...structuredClone(source),
                            id: `temp-${crypto.randomUUID()}`,
                            sortOrder: section.blocks.length,
                          };
                          patchSection(section.id, {
                            blocks: [...section.blocks, copy],
                          });
                          setSelectedBlockId(copy.id);
                        }}
                      />
                    </div>
                  )}
                />
              </main>

              <aside className="order-3 h-fit space-y-4 xl:order-none xl:sticky xl:top-32">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-body">Content blocks</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {selectedSection ? (
                      <BlockPalette
                        onAdd={addBlock}
                        allowedTypes={SECTION_REGISTRY[selectedSection.type].allowedBlockTypes}
                      />
                    ) : (
                      <Text size="sm" className="text-foreground-muted">
                        Select a section to add content.
                      </Text>
                    )}
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-body">Block properties</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <BlockEditor
                      block={selectedBlock}
                      onChange={(block) => {
                        if (!selectedSection) return;
                        patchSection(selectedSection.id, {
                          blocks: selectedSection.blocks.map((item) =>
                            item.id === block.id ? block : item,
                          ),
                        });
                      }}
                    />
                  </CardContent>
                </Card>
              </aside>
            </div>
          </TabsContent>

          <TabsContent value="preview" className="mt-5">
            <Card className="overflow-hidden border-primary/20 bg-gradient-to-br from-primary/8 via-surface to-accent/8">
              <CardContent className="flex flex-col items-center px-6 py-12 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Eye className="h-7 w-7" aria-hidden />
                </span>
                <h2 className="mt-4 text-h4 font-semibold">Preview the student experience</h2>
                <Text className="mt-2 max-w-xl text-foreground-secondary">
                  Review this live draft at true desktop, tablet, and mobile breakpoints in light or
                  dark mode. Opening Preview Mode does not save or publish changes.
                </Text>
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  <Badge variant="outline">{sections.length} sections</Badge>
                  <Badge variant="outline">
                    {sections.reduce((count, section) => count + section.blocks.length, 0)} blocks
                  </Badge>
                  {dirty ? <Badge variant="warning">Includes unsaved changes</Badge> : null}
                </div>
                <Button className="mt-6" onClick={() => setPreviewOpen(true)}>
                  <Eye className="h-4 w-4" aria-hidden />
                  Open Preview Mode
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="versions" className="mt-5">
            <Card>
              <CardHeader>
                <CardTitle>Version history</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {versionsQuery.isLoading ? (
                  <div className="space-y-2" aria-busy aria-label="Loading versions">
                    {Array.from({ length: 3 }).map((_, index) => (
                      <div key={index} className="h-16 animate-pulse rounded-lv bg-background-subtle" />
                    ))}
                  </div>
                ) : (versionsQuery.data ?? []).length === 0 ? (
                  <div className="rounded-lv border border-dashed border-border/70 bg-background-subtle/40 px-4 py-8 text-center">
                    <Text size="sm" className="text-foreground-muted">
                      No saved versions yet. Versions are created every time you save a draft or
                      publish.
                    </Text>
                  </div>
                ) : (
                  (versionsQuery.data ?? []).map((version) => (
                    <div
                      key={version.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lv border border-border/70 bg-surface p-3"
                    >
                      <div>
                        <Text className="font-medium">
                          v{version.version} {version.label ? `— ${version.label}` : ''}
                        </Text>
                        <Text size="sm" className="text-foreground-muted">
                          {new Date(version.createdAt).toLocaleString()}
                        </Text>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        isLoading={restoreVersion.isPending}
                        onClick={() =>
                          void restoreVersion
                            .mutateAsync(version.id)
                            .then(() => toast.success(`Restored version ${version.version}`))
                            .catch((error) => toast.error(getApiErrorMessage(error)))
                        }
                      >
                        Restore
                      </Button>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <Modal open={Boolean(deleteSectionTarget)} onOpenChange={(open) => !open && setDeleteSectionTarget(null)}>
        <ModalContent className="max-w-sm">
          <ModalHeader>
            <ModalTitle>Delete section?</ModalTitle>
            <ModalDescription>
              Its blocks will remain in the lesson as unassigned content. This can be undone by adding
              a new section and moving the blocks.
            </ModalDescription>
          </ModalHeader>
          <ModalFooter>
            <Button variant="ghost" onClick={() => setDeleteSectionTarget(null)}>Cancel</Button>
            <Button variant="danger" onClick={() => void confirmDeleteSection()}>Delete section</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <Modal open={deleteLessonOpen} onOpenChange={setDeleteLessonOpen}>
        <ModalContent className="max-w-sm">
          <ModalHeader>
            <ModalTitle>Delete this lesson?</ModalTitle>
            <ModalDescription>
              “{metadata.title}” and all of its sections and content will be permanently deleted.
            </ModalDescription>
          </ModalHeader>
          <ModalFooter>
            <Button variant="ghost" onClick={() => setDeleteLessonOpen(false)}>Cancel</Button>
            <Button variant="danger" onClick={() => void confirmDeleteLesson()}>Delete lesson</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <LessonPreviewMode
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title={metadata.title}
        summary={metadata.summary}
        estimatedMinutes={metadata.estimatedMinutes}
        sections={sections}
        courseId={courseId}
        lessonId={lessonId}
      />
    </>
  );
}
