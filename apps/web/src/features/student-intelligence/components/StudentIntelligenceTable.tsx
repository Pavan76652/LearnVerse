import {

  Avatar,

  AvatarFallback,

  AvatarImage,

  Badge,

  Button,

  EmptyState,

  Table,

  TableBody,

  TableCell,

  TableHead,

  TableHeader,

  TableRow,

  Text,

} from '@learnverse/ui';

import type { StudentIntelligenceListItem } from '@learnverse/types';

import { Eye, Flame, GraduationCap } from 'lucide-react';

import { formatMinutes, formatRelativeTime, studentInitials } from '../lib/format';



export interface StudentIntelligenceTableProps {

  students: StudentIntelligenceListItem[];

  onInspect: (student: StudentIntelligenceListItem) => void;

}



function AccuracyBadge({ attempts, accuracy }: { attempts: number; accuracy: number }) {

  if (attempts <= 0) {

    return (

      <Text size="sm" className="text-foreground-muted">

        —

      </Text>

    );

  }

  return (

    <Badge

      variant={accuracy >= 85 ? 'success' : accuracy >= 60 ? 'outline' : 'warning'}

      aria-label={`${accuracy}% quiz accuracy across ${attempts} attempts`}

    >

      {accuracy}%

    </Badge>

  );

}



/** Compact student cards for small screens. */

function StudentIntelligenceCards({

  students,

  onInspect,

}: StudentIntelligenceTableProps) {

  return (

    <ul className="grid gap-3 sm:grid-cols-2 lg:hidden">

      {students.map((student) => (

        <li

          key={student.userId}

          className="rounded-2xl border border-border/60 bg-surface/80 p-4 shadow-sm backdrop-blur-sm"

        >

          <div className="flex items-start gap-3">

            <Avatar size="sm">

              {student.avatarUrl ? <AvatarImage src={student.avatarUrl} alt="" /> : null}

              <AvatarFallback>

                {studentInitials(student.displayName, student.email)}

              </AvatarFallback>

            </Avatar>

            <div className="min-w-0 flex-1">

              <Text className="truncate font-semibold text-foreground">{student.displayName}</Text>

              <Text size="caption" className="truncate text-foreground-muted">

                {student.email}

              </Text>

            </div>

            <Button

              variant="ghost"

              size="sm"

              onClick={() => onInspect(student)}

              aria-label={`Inspect ${student.displayName}`}

            >

              <Eye className="h-4 w-4" aria-hidden />

            </Button>

          </div>



          <dl className="mt-3 grid grid-cols-2 gap-2">

            <div className="rounded-xl bg-background-subtle/50 px-2.5 py-2">

              <Text size="caption" className="text-foreground-muted">

                Study time

              </Text>

              <Text size="sm" className="font-semibold tabular-nums">

                {formatMinutes(student.totalStudyMinutes)}

              </Text>

            </div>

            <div className="rounded-xl bg-background-subtle/50 px-2.5 py-2">

              <Text size="caption" className="text-foreground-muted">

                Streak

              </Text>

              <Text size="sm" className="inline-flex items-center gap-1 font-semibold tabular-nums">

                {student.streakCurrent > 0 ? (

                  <>

                    <Flame className="h-3.5 w-3.5 text-warning" aria-hidden />

                    {student.streakCurrent}d

                  </>

                ) : (

                  '—'

                )}

              </Text>

            </div>

            <div className="rounded-xl bg-background-subtle/50 px-2.5 py-2">

              <Text size="caption" className="text-foreground-muted">

                Accuracy

              </Text>

              <div className="mt-0.5">

                <AccuracyBadge attempts={student.quizAttempts} accuracy={student.quizAccuracy} />

              </div>

            </div>

            <div className="rounded-xl bg-background-subtle/50 px-2.5 py-2">

              <Text size="caption" className="text-foreground-muted">

                Last active

              </Text>

              <Text size="sm" className="font-medium">

                {formatRelativeTime(student.lastActiveAt)}

              </Text>

            </div>

          </dl>



          <Text size="caption" className="mt-3 line-clamp-1 text-foreground-muted">

            {student.currentLessonTitle

              ? `Lesson: ${student.currentLessonTitle}`

              : 'No lesson in progress'}

          </Text>

        </li>

      ))}

    </ul>

  );

}



/** Per-student learning metrics — cards on mobile, table on large screens. */

export function StudentIntelligenceTable({ students, onInspect }: StudentIntelligenceTableProps) {

  if (students.length === 0) {

    return (

      <EmptyState

        icon={<GraduationCap className="h-7 w-7" />}

        title="No students found"

        description="Students appear here as soon as accounts exist. Try adjusting your search."

        className="rounded-xl border border-dashed border-border/70 bg-surface/40"

      />

    );

  }



  return (

    <>

      <StudentIntelligenceCards students={students} onInspect={onInspect} />



      <div className="hidden overflow-x-auto lg:block">

        <Table>

          <TableHeader>

            <TableRow className="hover:bg-transparent">

              <TableHead className="sticky left-0 z-[1] bg-surface">Student</TableHead>

              <TableHead className="text-right">Total time</TableHead>

              <TableHead className="text-right">Today</TableHead>

              <TableHead className="text-right">This week</TableHead>

              <TableHead>Current lesson</TableHead>

              <TableHead className="text-right">Lessons done</TableHead>

              <TableHead className="text-right">Quizzes</TableHead>

              <TableHead className="text-right">Accuracy</TableHead>

              <TableHead className="text-right">Playground</TableHead>

              <TableHead className="text-right">Practice</TableHead>

              <TableHead className="text-right">Streak</TableHead>

              <TableHead>Last active</TableHead>

              <TableHead className="sticky right-0 z-[1] bg-surface text-right">

                <span className="sr-only">Actions</span>

              </TableHead>

            </TableRow>

          </TableHeader>

          <TableBody>

            {students.map((student) => (

              <TableRow key={student.userId}>

                <TableCell className="sticky left-0 z-[1] bg-surface">

                  <div className="flex min-w-0 items-center gap-3">

                    <Avatar size="sm">

                      {student.avatarUrl ? <AvatarImage src={student.avatarUrl} alt="" /> : null}

                      <AvatarFallback>

                        {studentInitials(student.displayName, student.email)}

                      </AvatarFallback>

                    </Avatar>

                    <div className="min-w-0">

                      <Text className="max-w-[12rem] truncate font-medium leading-tight text-foreground">

                        {student.displayName}

                      </Text>

                      <Text size="caption" className="max-w-[12rem] truncate text-foreground-muted">

                        {student.email}

                      </Text>

                    </div>

                  </div>

                </TableCell>

                <TableCell className="text-right tabular-nums">

                  <Text size="sm" className="font-medium text-foreground">

                    {formatMinutes(student.totalStudyMinutes)}

                  </Text>

                </TableCell>

                <TableCell className="text-right tabular-nums">

                  <Text size="sm" className="text-foreground-secondary">

                    {formatMinutes(student.dailyStudyMinutes)}

                  </Text>

                </TableCell>

                <TableCell className="text-right tabular-nums">

                  <Text size="sm" className="text-foreground-secondary">

                    {formatMinutes(student.weeklyStudyMinutes)}

                  </Text>

                </TableCell>

                <TableCell>

                  <Text size="sm" className="max-w-[11rem] truncate text-foreground-secondary">

                    {student.currentLessonTitle ?? '—'}

                  </Text>

                </TableCell>

                <TableCell className="text-right tabular-nums">

                  <Text size="sm" className="text-foreground-secondary">

                    {student.completedLessons}

                  </Text>

                </TableCell>

                <TableCell className="text-right tabular-nums">

                  <Text size="sm" className="text-foreground-secondary">

                    {student.quizAttempts}

                  </Text>

                </TableCell>

                <TableCell className="text-right tabular-nums">

                  <AccuracyBadge attempts={student.quizAttempts} accuracy={student.quizAccuracy} />

                </TableCell>

                <TableCell className="text-right tabular-nums">

                  <Text size="sm" className="text-foreground-secondary">

                    {student.playgroundRuns}

                  </Text>

                </TableCell>

                <TableCell className="text-right tabular-nums">

                  <Text size="sm" className="text-foreground-secondary">

                    {student.practiceAttempts}

                  </Text>

                </TableCell>

                <TableCell className="text-right">

                  {student.streakCurrent > 0 ? (

                    <span className="inline-flex items-center gap-1 tabular-nums text-body-sm text-foreground-secondary">

                      <Flame className="h-3.5 w-3.5 text-warning" aria-hidden />

                      <span aria-label={`${student.streakCurrent} day streak`}>

                        {student.streakCurrent}

                      </span>

                    </span>

                  ) : (

                    <Text size="sm" className="text-foreground-muted">

                      —

                    </Text>

                  )}

                </TableCell>

                <TableCell>

                  <Text size="sm" className="whitespace-nowrap text-foreground-secondary">

                    {formatRelativeTime(student.lastActiveAt)}

                  </Text>

                </TableCell>

                <TableCell className="sticky right-0 z-[1] bg-surface text-right">

                  <Button

                    variant="ghost"

                    size="sm"

                    onClick={() => onInspect(student)}

                    aria-label={`Inspect ${student.displayName}`}

                  >

                    <Eye className="h-4 w-4" aria-hidden />

                    Inspect

                  </Button>

                </TableCell>

              </TableRow>

            ))}

          </TableBody>

        </Table>

      </div>

    </>

  );

}


