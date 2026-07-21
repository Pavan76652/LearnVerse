import { useQuery } from '@tanstack/react-query';
import {
  getAdminCurriculumOverview,
  getModuleProgress,
  getPythonCompleteStructure,
} from '../api/curriculum-api';

export function usePythonCompleteStructure() {
  return useQuery({
    queryKey: ['curriculum', 'python-complete', 'structure'],
    queryFn: getPythonCompleteStructure,
  });
}

export function useModuleProgress(enabled = true) {
  return useQuery({
    queryKey: ['curriculum', 'python-complete', 'progress'],
    queryFn: getModuleProgress,
    enabled,
  });
}

export function useAdminCurriculumOverview() {
  return useQuery({
    queryKey: ['curriculum', 'python-complete', 'admin'],
    queryFn: getAdminCurriculumOverview,
  });
}
