import { useMemo, useState } from 'react';
import { Button, Container, Heading, Skeleton, Text } from '@learnverse/ui';
import type { SkillTreeSkillDto } from '@learnverse/types';
import { GitBranch } from 'lucide-react';
import { motion } from 'framer-motion';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle';
import { SkillTreeCanvas } from '../components/SkillTreeCanvas';
import { SkillTreeHoverDetails } from '../components/SkillTreeHoverDetails';
import { SkillTreeLegend } from '../components/SkillTreeLegend';
import { SkillTreeProgress } from '../components/SkillTreeProgress';
import { SkillTreeSkillList } from '../components/SkillTreeSkillList';
import { useSkillTree } from '../hooks/use-skill-tree';

export function SkillTreePage() {
  useDocumentTitle('Skill Tree');
  const [courseId, setCourseId] = useState<string | undefined>(undefined);
  const [hovered, setHovered] = useState<SkillTreeSkillDto | null>(null);
  const [selected, setSelected] = useState<SkillTreeSkillDto | null>(null);

  const query = useSkillTree(courseId);
  const data = query.data;

  const detailSkill = selected ?? hovered;

  const defaultCollapsed = useMemo(() => {
    if (!data) return [];
    // Collapse modules that are fully locked to keep the first viewport readable.
    return data.course.modules
      .filter((m) => m.status === 'locked' && m.skills.length > 4)
      .map((m) => m.id);
  }, [data]);

  return (
    <Container className="space-y-6 py-8">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative overflow-hidden rounded-3xl border border-border/60 bg-gradient-to-br from-teal-500/10 via-surface/80 to-sky-500/10 p-6 shadow-sm backdrop-blur-xl sm:p-8"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-teal-400/15 blur-3xl dark:bg-teal-400/10"
        />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div>
            <Heading level={1} className="flex items-center gap-2">
              <GitBranch className="h-7 w-7 text-teal-500" aria-hidden />
              Skill Tree
            </Heading>
            <Text className="mt-2 max-w-xl text-foreground-secondary">
              Course → modules → skills. Track completed, locked, and upcoming skills with live
              progress.
            </Text>
          </div>
          {data && data.catalog.length > 1 ? (
            <div className="flex flex-wrap gap-2">
              {data.catalog.map((item) => (
                <Button
                  key={item.courseId}
                  size="sm"
                  variant={
                    (courseId ?? data.course.id) === item.courseId ? 'secondary' : 'outline'
                  }
                  onClick={() => {
                    setCourseId(item.courseId);
                    setSelected(null);
                    setHovered(null);
                  }}
                >
                  {item.title}
                </Button>
              ))}
            </div>
          ) : null}
        </div>

        {data ? (
          <div className="relative mt-5">
            <SkillTreeProgress progress={data.progress} />
          </div>
        ) : null}
      </motion.div>

      {query.isLoading ? (
        <Skeleton className="h-[560px] w-full rounded-3xl" />
      ) : query.isError || !data ? (
        <Text className="text-foreground-muted">Could not load your skill tree right now.</Text>
      ) : data.catalog.length === 0 ? (
        <div className="rounded-3xl border border-border/60 bg-surface/80 p-8 text-center">
          <Text className="font-semibold">No enrolled courses yet</Text>
          <Text size="sm" className="mt-2 text-foreground-muted">
            Enroll in a course to visualize your skill path here.
          </Text>
        </div>
      ) : (
        <div className="grid gap-5 xl:grid-cols-12">
          <div className="space-y-3 xl:col-span-8">
            <SkillTreeCanvas
              course={data.course}
              defaultCollapsedModuleIds={defaultCollapsed}
              onSkillHover={setHovered}
              onSkillSelect={setSelected}
            />
            <SkillTreeLegend />
          </div>
          <aside className="space-y-4 xl:col-span-4">
            <SkillTreeHoverDetails skill={detailSkill} />
            <div className="rounded-3xl border border-border/60 bg-surface/80 p-4 shadow-sm backdrop-blur-xl space-y-5">
              <SkillTreeSkillList
                title="Completed skills"
                skills={data.completed}
                selectedId={selected?.id}
                onSelect={setSelected}
              />
              <SkillTreeSkillList
                title="Upcoming skills"
                skills={data.upcoming}
                selectedId={selected?.id}
                onSelect={setSelected}
              />
              <SkillTreeSkillList
                title="Locked skills"
                skills={data.locked}
                selectedId={selected?.id}
                onSelect={setSelected}
              />
            </div>
          </aside>
        </div>
      )}
    </Container>
  );
}
