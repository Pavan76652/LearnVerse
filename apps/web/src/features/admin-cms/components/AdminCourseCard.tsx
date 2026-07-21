import {
  Badge,
  Button,
  Card,
  CardContent,
  CardFooter,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Text,
  cn,
} from '@learnverse/ui';
import {
  COURSE_STATUS_ORDER,
  getCourseStatusMeta,
  type AdminCourseSummary,
  type CourseStatus,
  type CourseStatusTone,
} from '@learnverse/types';
import { motion, useReducedMotion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import {
  BookOpen,
  Copy,
  EyeOff,
  MoreHorizontal,
  Pencil,
  Send,
  Trash2,
  Users,
} from 'lucide-react';

/** Maps a semantic status tone to a design-system badge variant. */
const TONE_BADGE: Record<CourseStatusTone, 'secondary' | 'default' | 'warning' | 'success' | 'outline'> = {
  neutral: 'secondary',
  info: 'default',
  warning: 'warning',
  success: 'success',
  muted: 'outline',
};

export interface AdminCourseCardProps {
  course: AdminCourseSummary;
  busy?: boolean;
  onEdit: (course: AdminCourseSummary) => void;
  onPublish: (course: AdminCourseSummary) => void;
  onUnpublish: (course: AdminCourseSummary) => void;
  onDelete: (course: AdminCourseSummary) => void;
  onDuplicate: (course: AdminCourseSummary) => void;
  onStatusChange: (course: AdminCourseSummary, status: CourseStatus) => void;
}

/** Reusable management card for admin course collections. */
export function AdminCourseCard({
  course,
  busy,
  onEdit,
  onPublish,
  onUnpublish,
  onDelete,
  onDuplicate,
  onStatusChange,
}: AdminCourseCardProps) {
  const reduceMotion = useReducedMotion();
  const status = getCourseStatusMeta(course.status);

  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={reduceMotion ? undefined : { y: -3 }}
      transition={{ duration: 0.22 }}
      className="h-full"
    >
      <Card className="group flex h-full flex-col overflow-hidden border-border/70 bg-surface/80 shadow-sm transition-shadow hover:shadow-lv-lg">
        <div className="relative aspect-[16/8] overflow-hidden bg-gradient-to-br from-primary/20 via-secondary/10 to-background-subtle">
          {course.coverImageUrl ? (
            <img
              src={course.coverImageUrl}
              alt=""
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-slow group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full items-center justify-center" aria-hidden>
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface/80 text-primary shadow-lv backdrop-blur">
                <BookOpen className="h-6 w-6" />
              </span>
            </div>
          )}
          <Badge variant={TONE_BADGE[status.tone]} className="absolute left-3 top-3 backdrop-blur">
            {status.label}
          </Badge>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="icon-sm"
                className="absolute right-3 top-3 bg-surface/90 backdrop-blur"
                aria-label={`Actions for ${course.title}`}
                disabled={busy}
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={() => onEdit(course)}>
                <Pencil className="h-4 w-4" /> Edit
              </DropdownMenuItem>
              {course.status === 'published' ? (
                <DropdownMenuItem onSelect={() => onUnpublish(course)}>
                  <EyeOff className="h-4 w-4" /> Unpublish
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem onSelect={() => onPublish(course)}>
                  <Send className="h-4 w-4" /> Publish
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onSelect={() => onDuplicate(course)}>
                <Copy className="h-4 w-4" /> Duplicate
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onSelect={() => onDelete(course)}
                className="text-error data-[highlighted]:bg-error-subtle"
              >
                <Trash2 className="h-4 w-4" /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <CardContent className="flex flex-1 flex-col gap-4 pt-5">
          <div>
            <div className="mb-1.5 flex items-start justify-between gap-3">
              <h2 className="line-clamp-2 text-h4 font-semibold text-foreground">{course.title}</h2>
              {course.difficulty ? (
                <Badge variant="outline" className="shrink-0 capitalize">
                  {course.difficulty}
                </Badge>
              ) : null}
            </div>
            <Text size="sm" className="line-clamp-3 min-h-[3.75rem] leading-relaxed text-foreground-secondary">
              {course.description || 'No description has been added yet.'}
            </Text>
          </div>

          <div className="mt-auto grid grid-cols-2 gap-2">
            <Stat icon={BookOpen} value={course.lessonCount} label="Lessons" />
            <Stat icon={Users} value={course.enrollmentCount} label="Students" />
          </div>
        </CardContent>

        <CardFooter className="flex items-center gap-2 border-t border-border/60 bg-background-subtle/30 pt-4">
          <label className="min-w-0 flex-1">
            <span className="sr-only">Status for {course.title}</span>
            <select
              value={course.status}
              onChange={(event) =>
                onStatusChange(course, event.target.value as CourseStatus)
              }
              disabled={busy}
              title={status.description}
              className={cn(
                'lv-focus-ring h-9 w-full rounded-lv border border-border bg-surface px-2.5 text-body-sm text-foreground',
                'disabled:cursor-wait disabled:opacity-60',
              )}
            >
              {COURSE_STATUS_ORDER.map((meta) => (
                <option key={meta.value} value={meta.value}>
                  {meta.label}
                </option>
              ))}
            </select>
          </label>
          <Button size="sm" variant="outline" onClick={() => onEdit(course)} disabled={busy}>
            <Pencil className="h-3.5 w-3.5" />
            <span className="ml-1.5">Edit</span>
          </Button>
        </CardFooter>
      </Card>
    </motion.article>
  );
}

function Stat({
  icon: Icon,
  value,
  label,
}: {
  icon: LucideIcon;
  value: number;
  label: string;
}) {
  return (
    <div className="rounded-xl border border-border/60 bg-background-subtle/50 p-2.5">
      <div className="flex items-center gap-1.5 text-foreground-muted">
        <Icon className="h-3.5 w-3.5" aria-hidden />
        <span className="text-caption">{label}</span>
      </div>
      <p className="mt-1 text-body-sm font-semibold tabular-nums text-foreground">
        {value.toLocaleString()}
      </p>
    </div>
  );
}
