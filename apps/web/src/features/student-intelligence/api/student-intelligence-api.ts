import type {
  AnalyticsRange,
  ApiResponse,
  StudentIntelligenceDetail,
  StudentIntelligenceListQuery,
  StudentIntelligenceListResult,
  StudentIntelligenceOverview,
  StudentLearningProfile,
} from '@learnverse/types';
import { apiClient } from '../../../lib/api-client';

export async function getStudentIntelligenceOverview(): Promise<StudentIntelligenceOverview> {
  const res = await apiClient.get<ApiResponse<StudentIntelligenceOverview>>(
    '/student-intelligence/overview',
  );
  return res.data.data;
}

export async function listStudentIntelligence(
  query: StudentIntelligenceListQuery = {},
): Promise<StudentIntelligenceListResult> {
  const res = await apiClient.get<ApiResponse<StudentIntelligenceListResult>>(
    '/student-intelligence/students',
    {
      params: {
        page: query.page ?? 1,
        limit: query.limit ?? 10,
        ...(query.search ? { search: query.search } : {}),
        ...(query.sort ? { sort: query.sort } : {}),
      },
    },
  );
  return res.data.data;
}

export async function getStudentIntelligenceDetail(
  userId: string,
  range: AnalyticsRange = '30d',
): Promise<StudentIntelligenceDetail> {
  const res = await apiClient.get<ApiResponse<StudentIntelligenceDetail>>(
    `/student-intelligence/students/${userId}`,
    { params: { range } },
  );
  return res.data.data;
}

export async function getStudentLearningProfile(
  userId: string,
  range: AnalyticsRange = '30d',
): Promise<StudentLearningProfile> {
  const res = await apiClient.get<ApiResponse<StudentLearningProfile>>(
    `/student-intelligence/students/${userId}/profile`,
    { params: { range } },
  );
  return res.data.data;
}
