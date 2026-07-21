import type { ApiResponse, SkillTreeResponse } from '@learnverse/types';
import { apiClient } from '../../../lib/api-client';

export async function getSkillTree(courseId?: string): Promise<SkillTreeResponse> {
  const res = await apiClient.get<ApiResponse<SkillTreeResponse>>('/skill-tree', {
    params: courseId ? { courseId } : undefined,
  });
  return res.data.data;
}
