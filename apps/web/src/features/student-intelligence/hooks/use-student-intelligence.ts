import { useQuery } from '@tanstack/react-query';
import type { AnalyticsRange, StudentIntelligenceListQuery } from '@learnverse/types';
import {
  getStudentIntelligenceDetail,
  getStudentIntelligenceOverview,
  getStudentLearningProfile,
  listStudentIntelligence,
} from '../api/student-intelligence-api';

const ROOT_KEY = 'student-intelligence';
const STALE_MS = 60_000;

export function useStudentIntelligenceOverview() {
  return useQuery({
    queryKey: [ROOT_KEY, 'overview'],
    queryFn: getStudentIntelligenceOverview,
    staleTime: STALE_MS,
  });
}

export function useStudentIntelligenceList(query: StudentIntelligenceListQuery) {
  return useQuery({
    queryKey: [ROOT_KEY, 'students', query],
    queryFn: () => listStudentIntelligence(query),
    placeholderData: (previous) => previous,
    staleTime: 30_000,
  });
}

export function useStudentIntelligenceDetail(userId: string | null, range: AnalyticsRange) {
  return useQuery({
    queryKey: [ROOT_KEY, 'detail', userId, range],
    queryFn: () => getStudentIntelligenceDetail(userId!, range),
    enabled: Boolean(userId),
    staleTime: STALE_MS,
  });
}

export function useStudentLearningProfile(userId: string | null, range: AnalyticsRange) {
  return useQuery({
    queryKey: [ROOT_KEY, 'learning-profile', userId, range],
    queryFn: () => getStudentLearningProfile(userId!, range),
    enabled: Boolean(userId),
    staleTime: STALE_MS,
  });
}
