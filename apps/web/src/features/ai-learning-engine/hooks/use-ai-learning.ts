import { useMutation } from '@tanstack/react-query';
import { autoSaveLessonDraft, executeCode, recordFlashcardReview, sendTutorMessage } from '../api/ai-learning-api';

export function useSendTutorMessage() {
  return useMutation({ mutationFn: sendTutorMessage });
}

export function useExecuteCode() {
  return useMutation({ mutationFn: executeCode });
}

export function useAutoSave() {
  return useMutation({
    mutationFn: ({ lessonId, ...input }: { lessonId: string; blockId?: string; draftJson: unknown }) =>
      autoSaveLessonDraft(lessonId, input),
  });
}

export function useRecordFlashcardReview() {
  return useMutation({ mutationFn: recordFlashcardReview });
}
