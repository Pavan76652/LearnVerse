import type { Request, Response } from 'express';
import { successResponse } from '../../lib/response.js';
import * as notesRevision from './notes-revision.service.js';

export async function getHubHandler(req: Request, res: Response): Promise<void> {
  const hub = await notesRevision.getRevisionHub(req.user!.sub);
  res.json(successResponse(hub, req.requestId));
}

export async function listNotesHandler(req: Request, res: Response): Promise<void> {
  const notes = await notesRevision.listNotes(req.user!.sub, req.query as {
    lessonId?: string;
    isRevision?: boolean;
    pinnedOnly?: boolean;
  });
  res.json(successResponse(notes, req.requestId));
}

export async function searchNotesHandler(req: Request, res: Response): Promise<void> {
  const notes = await notesRevision.searchNotes(req.user!.sub, req.query.q as string);
  res.json(successResponse(notes, req.requestId));
}

export async function createNoteHandler(req: Request, res: Response): Promise<void> {
  const note = await notesRevision.createNote(req.user!.sub, req.body);
  res.status(201).json(successResponse(note, req.requestId));
}

export async function updateNoteHandler(req: Request, res: Response): Promise<void> {
  const note = await notesRevision.updateNote(req.user!.sub, req.params.noteId!, req.body);
  res.json(successResponse(note, req.requestId));
}

export async function deleteNoteHandler(req: Request, res: Response): Promise<void> {
  const result = await notesRevision.deleteNote(req.user!.sub, req.params.noteId!);
  res.json(successResponse(result, req.requestId));
}

export async function togglePinNoteHandler(req: Request, res: Response): Promise<void> {
  const note = await notesRevision.togglePinNote(req.user!.sub, req.params.noteId!);
  res.json(successResponse(note, req.requestId));
}

export async function exportNotesHandler(req: Request, res: Response): Promise<void> {
  const exported = await notesRevision.exportNotes(req.user!.sub);
  res.json(successResponse(exported, req.requestId));
}

export async function summarizeNoteHandler(req: Request, res: Response): Promise<void> {
  const summary = await notesRevision.summarizeNote(req.user!.sub, req.body);
  res.json(successResponse(summary, req.requestId));
}

export async function createBookmarkHandler(req: Request, res: Response): Promise<void> {
  const bookmark = await notesRevision.createBookmark(req.user!.sub, req.body);
  res.status(201).json(successResponse(bookmark, req.requestId));
}

export async function deleteBookmarkHandler(req: Request, res: Response): Promise<void> {
  const result = await notesRevision.deleteBookmark(req.user!.sub, req.params.bookmarkId!);
  res.json(successResponse(result, req.requestId));
}

export async function togglePinBookmarkHandler(req: Request, res: Response): Promise<void> {
  const bookmark = await notesRevision.togglePinBookmark(req.user!.sub, req.params.bookmarkId!);
  res.json(successResponse(bookmark, req.requestId));
}

export async function createHighlightHandler(req: Request, res: Response): Promise<void> {
  const highlight = await notesRevision.createHighlight(req.user!.sub, req.body);
  res.status(201).json(successResponse(highlight, req.requestId));
}

export async function deleteHighlightHandler(req: Request, res: Response): Promise<void> {
  const result = await notesRevision.deleteHighlight(req.user!.sub, req.params.highlightId!);
  res.json(successResponse(result, req.requestId));
}

export async function getDueFlashcardsHandler(req: Request, res: Response): Promise<void> {
  const cards = await notesRevision.getDueFlashcards(req.user!.sub);
  res.json(successResponse(cards, req.requestId));
}

export async function reviewFlashcardHandler(req: Request, res: Response): Promise<void> {
  const result = await notesRevision.reviewFlashcard(req.user!.sub, req.body);
  res.json(successResponse(result, req.requestId));
}

export async function startSessionHandler(req: Request, res: Response): Promise<void> {
  const session = await notesRevision.startRevisionSession(req.user!.sub, req.body);
  res.status(201).json(successResponse(session, req.requestId));
}

export async function endSessionHandler(req: Request, res: Response): Promise<void> {
  const session = await notesRevision.endRevisionSession(
    req.user!.sub,
    req.params.sessionId!,
    req.body,
  );
  res.json(successResponse(session, req.requestId));
}

export async function createReminderHandler(req: Request, res: Response): Promise<void> {
  const reminder = await notesRevision.createReminder(req.user!.sub, req.body);
  res.status(201).json(successResponse(reminder, req.requestId));
}

export async function dismissReminderHandler(req: Request, res: Response): Promise<void> {
  const reminder = await notesRevision.dismissReminder(req.user!.sub, req.params.reminderId!);
  res.json(successResponse(reminder, req.requestId));
}

export async function deleteReminderHandler(req: Request, res: Response): Promise<void> {
  const result = await notesRevision.deleteReminder(req.user!.sub, req.params.reminderId!);
  res.json(successResponse(result, req.requestId));
}
