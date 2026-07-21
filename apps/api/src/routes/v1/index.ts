import type { Router } from 'express';
import { Router as createRouter } from 'express';
import { authRouter } from '../../modules/auth/auth.routes.js';
import { coursesRouter } from '../../modules/courses/courses.routes.js';
import { usersRouter } from '../../modules/users/users.routes.js';
import { aiLearningRouter } from '../../modules/ai-learning-engine/ai-learning-engine.routes.js';
import { aiTutorRouter } from '../../modules/ai-tutor/ai-tutor.routes.js';
import { cmsRouter } from '../../modules/cms/cms.routes.js';
import { gamificationRouter } from '../../modules/gamification/gamification.routes.js';
import { progressRouter } from '../../modules/progress/progress.routes.js';
import { contentEngineRouter } from '../../modules/content-engine/content-engine.routes.js';
import { playgroundRouter } from '../../modules/playground/playground.routes.js';
import { learningAnalyticsRouter } from '../../modules/learning-analytics/analytics.routes.js';
import { notesRevisionRouter } from '../../modules/notes-revision/notes-revision.routes.js';
import { aiRecommendationsRouter } from '../../modules/ai-recommendations/ai-recommendations.routes.js';
import { curriculumRouter } from '../../modules/curriculum/curriculum.routes.js';
import { lessonTemplatesRouter } from '../../modules/lesson-templates/lesson-templates.routes.js';
import { pythonAssessmentsRouter } from '../../modules/python-assessments/python-assessments.routes.js';
import { mediaRouter } from '../../modules/media/media.routes.js';
import { studentIntelligenceRouter } from '../../modules/student-intelligence/student-intelligence.routes.js';
import { notificationsRouter } from '../../modules/notifications/notifications.routes.js';
import { announcementsRouter } from '../../modules/announcements/announcements.routes.js';
import { skillTreeRouter } from '../../modules/skill-tree/skill-tree.routes.js';
import { aiMentorRouter } from '../../modules/ai-mentor/ai-mentor.routes.js';

export const v1Router: Router = createRouter();

v1Router.get('/', (_req, res) => {
  res.json({
    data: {
      name: 'Learnverse API',
      version: 'v1',
      documentation: '/api/docs',
    },
    meta: {
      requestId: res.getHeader('X-Request-Id'),
      timestamp: new Date().toISOString(),
    },
  });
});

v1Router.use('/auth', authRouter);
v1Router.use('/courses', coursesRouter);
v1Router.use('/users', usersRouter);
v1Router.use('/ai-learning', aiLearningRouter);
v1Router.use('/ai-tutor', aiTutorRouter);
v1Router.use('/cms', cmsRouter);
v1Router.use('/gamification', gamificationRouter);
v1Router.use('/progress', progressRouter);
v1Router.use('/content-engine', contentEngineRouter);
v1Router.use('/playground', playgroundRouter);
v1Router.use('/learning-analytics', learningAnalyticsRouter);
v1Router.use('/notes-revision', notesRevisionRouter);
v1Router.use('/ai-recommendations', aiRecommendationsRouter);
v1Router.use('/curriculum', curriculumRouter);
v1Router.use('/lesson-templates', lessonTemplatesRouter);
v1Router.use('/python-assessments', pythonAssessmentsRouter);
v1Router.use('/media', mediaRouter);
v1Router.use('/student-intelligence', studentIntelligenceRouter);
v1Router.use('/notifications', notificationsRouter);
v1Router.use('/announcements', announcementsRouter);
v1Router.use('/skill-tree', skillTreeRouter);
v1Router.use('/ai-mentor', aiMentorRouter);
