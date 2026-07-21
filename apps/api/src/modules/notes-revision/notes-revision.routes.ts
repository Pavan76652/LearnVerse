import { Router, type Router as RouterType } from 'express';
import { asyncHandler } from '../../lib/async-handler.js';
import { authMiddleware } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import {
  createBookmarkHandler,
  createHighlightHandler,
  createNoteHandler,
  createReminderHandler,
  deleteBookmarkHandler,
  deleteHighlightHandler,
  deleteNoteHandler,
  deleteReminderHandler,
  dismissReminderHandler,
  endSessionHandler,
  exportNotesHandler,
  getDueFlashcardsHandler,
  getHubHandler,
  listNotesHandler,
  reviewFlashcardHandler,
  searchNotesHandler,
  summarizeNoteHandler,
  startSessionHandler,
  togglePinBookmarkHandler,
  togglePinNoteHandler,
  updateNoteHandler,
} from './notes-revision.controller.js';
import {
  bookmarkIdParamSchema,
  createBookmarkSchema,
  createHighlightSchema,
  createNoteSchema,
  createReminderSchema,
  endSessionSchema,
  highlightIdParamSchema,
  listNotesSchema,
  noteIdParamSchema,
  reminderIdParamSchema,
  reviewFlashcardSchema,
  searchNotesSchema,
  sessionIdParamSchema,
  startSessionSchema,
  summarizeNoteSchema,
  updateNoteSchema,
} from './notes-revision.validation.js';

export const notesRevisionRouter: RouterType = Router();

notesRevisionRouter.use(authMiddleware);

notesRevisionRouter.get('/hub', asyncHandler(getHubHandler));
notesRevisionRouter.get('/notes', validate(listNotesSchema, 'query'), asyncHandler(listNotesHandler));
notesRevisionRouter.get('/notes/search', validate(searchNotesSchema, 'query'), asyncHandler(searchNotesHandler));
notesRevisionRouter.post('/notes/summary', validate(summarizeNoteSchema), asyncHandler(summarizeNoteHandler));
notesRevisionRouter.post('/notes', validate(createNoteSchema), asyncHandler(createNoteHandler));
notesRevisionRouter.patch(
  '/notes/:noteId',
  validate(noteIdParamSchema, 'params'),
  validate(updateNoteSchema),
  asyncHandler(updateNoteHandler),
);
notesRevisionRouter.delete(
  '/notes/:noteId',
  validate(noteIdParamSchema, 'params'),
  asyncHandler(deleteNoteHandler),
);
notesRevisionRouter.post(
  '/notes/:noteId/pin',
  validate(noteIdParamSchema, 'params'),
  asyncHandler(togglePinNoteHandler),
);
notesRevisionRouter.get('/notes/export', asyncHandler(exportNotesHandler));

notesRevisionRouter.post('/bookmarks', validate(createBookmarkSchema), asyncHandler(createBookmarkHandler));
notesRevisionRouter.delete(
  '/bookmarks/:bookmarkId',
  validate(bookmarkIdParamSchema, 'params'),
  asyncHandler(deleteBookmarkHandler),
);
notesRevisionRouter.post(
  '/bookmarks/:bookmarkId/pin',
  validate(bookmarkIdParamSchema, 'params'),
  asyncHandler(togglePinBookmarkHandler),
);

notesRevisionRouter.post('/highlights', validate(createHighlightSchema), asyncHandler(createHighlightHandler));
notesRevisionRouter.delete(
  '/highlights/:highlightId',
  validate(highlightIdParamSchema, 'params'),
  asyncHandler(deleteHighlightHandler),
);

notesRevisionRouter.get('/flashcards/due', asyncHandler(getDueFlashcardsHandler));
notesRevisionRouter.post('/flashcards/review', validate(reviewFlashcardSchema), asyncHandler(reviewFlashcardHandler));

notesRevisionRouter.post('/sessions', validate(startSessionSchema), asyncHandler(startSessionHandler));
notesRevisionRouter.patch(
  '/sessions/:sessionId/end',
  validate(sessionIdParamSchema, 'params'),
  validate(endSessionSchema),
  asyncHandler(endSessionHandler),
);

notesRevisionRouter.post('/reminders', validate(createReminderSchema), asyncHandler(createReminderHandler));
notesRevisionRouter.post(
  '/reminders/:reminderId/dismiss',
  validate(reminderIdParamSchema, 'params'),
  asyncHandler(dismissReminderHandler),
);
notesRevisionRouter.delete(
  '/reminders/:reminderId',
  validate(reminderIdParamSchema, 'params'),
  asyncHandler(deleteReminderHandler),
);
