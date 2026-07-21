import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, Badge, Card, CardContent, CardHeader, CardTitle, Text } from '@learnverse/ui';
import type { ReactNode } from 'react';

interface CourseStructureTreeProps {
  modules: Array<{
    id: string;
    title: string;
    chapters: Array<{
      id: string;
      title: string;
      lessons: Array<{ id: string; title: string; estimatedMinutes?: number }>;
    }>;
  }>;
  lessonAction?: (lessonId: string) => ReactNode;
}

export function CourseStructureTree({ modules, lessonAction }: CourseStructureTreeProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Course Structure</CardTitle>
      </CardHeader>
      <CardContent>
        <Accordion type="multiple">
          {modules.map((module) => (
            <AccordionItem key={module.id} value={module.id}>
              <AccordionTrigger>{module.title}</AccordionTrigger>
              <AccordionContent>
                <div className="space-y-3">
                  {module.chapters.map((chapter) => (
                    <div key={chapter.id} className="rounded-lv border border-border p-3">
                      <Text size="label">{chapter.title}</Text>
                      <div className="mt-2 space-y-2">
                        {chapter.lessons.map((lesson) => (
                          <div key={lesson.id} className="flex items-center justify-between rounded-md bg-background-subtle px-3 py-2">
                            <div className="flex items-center gap-2">
                              <Text size="sm">{lesson.title}</Text>
                              {lesson.estimatedMinutes ? (
                                <Badge variant="outline">{lesson.estimatedMinutes} min</Badge>
                              ) : null}
                            </div>
                            {lessonAction ? lessonAction(lesson.id) : null}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </CardContent>
    </Card>
  );
}
