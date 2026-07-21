import { useQuery } from '@tanstack/react-query';
import { getSkillTree } from '../api/skill-tree-api';

export function useSkillTree(courseId?: string) {
  return useQuery({
    queryKey: ['skill-tree', courseId ?? 'default'],
    queryFn: () => getSkillTree(courseId),
  });
}
