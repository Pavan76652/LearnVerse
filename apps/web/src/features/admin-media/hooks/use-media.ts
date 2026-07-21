import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { MediaAssetListQuery } from '@learnverse/types';
import {
  createMediaFolder,
  deleteMediaAsset,
  deleteMediaFolder,
  listMediaAssets,
  listMediaFolders,
  replaceMediaAsset,
  updateMediaAsset,
  uploadMediaAsset,
} from '../api/media-api';

export function useMediaAssets(query: MediaAssetListQuery) {
  return useQuery({
    queryKey: ['admin-media', 'assets', query],
    queryFn: () => listMediaAssets(query),
    placeholderData: (previous) => previous,
  });
}

export function useMediaFolders() {
  return useQuery({ queryKey: ['admin-media', 'folders'], queryFn: listMediaFolders });
}

export function useMediaMutations() {
  const client = useQueryClient();
  const invalidate = () => client.invalidateQueries({ queryKey: ['admin-media'] });
  return {
    upload: useMutation({ mutationFn: uploadMediaAsset, onSuccess: invalidate }),
    replace: useMutation({
      mutationFn: ({ assetId, ...input }: Parameters<typeof replaceMediaAsset>[1] & { assetId: string }) =>
        replaceMediaAsset(assetId, input),
      onSuccess: invalidate,
    }),
    update: useMutation({
      mutationFn: ({ assetId, ...input }: Parameters<typeof updateMediaAsset>[1] & { assetId: string }) =>
        updateMediaAsset(assetId, input),
      onSuccess: invalidate,
    }),
    remove: useMutation({ mutationFn: deleteMediaAsset, onSuccess: invalidate }),
    createFolder: useMutation({ mutationFn: createMediaFolder, onSuccess: invalidate }),
    deleteFolder: useMutation({ mutationFn: deleteMediaFolder, onSuccess: invalidate }),
  };
}
