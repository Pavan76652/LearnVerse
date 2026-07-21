import type {
  CreateMediaFolderRequest,
  MediaAssetListQuery,
  MediaAssetListResult,
  MediaAssetRecord,
  MediaFolderRecord,
  MediaKind,
  UpdateMediaAssetRequest,
} from '@learnverse/types';
import { apiClient } from '../../../lib/api-client';

const BASE = '/media';

export async function listMediaAssets(query: MediaAssetListQuery) {
  const { data } = await apiClient.get(`${BASE}/assets`, { params: query });
  return data.data as MediaAssetListResult;
}

export async function uploadMediaAsset(input: {
  file: File;
  kind: MediaKind;
  folderId?: string | null;
  name?: string;
  onProgress?: (percentage: number) => void;
}) {
  const { data } = await apiClient.post(`${BASE}/assets`, input.file, {
    headers: {
      'Content-Type': 'application/octet-stream',
      'X-Media-Filename': encodeURIComponent(input.file.name),
      'X-Media-Mime': input.file.type || 'application/octet-stream',
      'X-Media-Kind': input.kind,
      ...(input.folderId ? { 'X-Media-Folder-Id': input.folderId } : {}),
      ...(input.name ? { 'X-Media-Name': encodeURIComponent(input.name) } : {}),
    },
    onUploadProgress: (event) => {
      if (event.total) input.onProgress?.(Math.round((event.loaded / event.total) * 100));
    },
  });
  return data.data as MediaAssetRecord;
}

export async function replaceMediaAsset(
  assetId: string,
  input: { file: File; kind: MediaKind; onProgress?: (percentage: number) => void },
) {
  const { data } = await apiClient.post(`${BASE}/assets/${assetId}/replace`, input.file, {
    headers: {
      'Content-Type': 'application/octet-stream',
      'X-Media-Filename': encodeURIComponent(input.file.name),
      'X-Media-Mime': input.file.type || 'application/octet-stream',
      'X-Media-Kind': input.kind,
    },
    onUploadProgress: (event) => {
      if (event.total) input.onProgress?.(Math.round((event.loaded / event.total) * 100));
    },
  });
  return data.data as MediaAssetRecord;
}

export async function updateMediaAsset(assetId: string, input: UpdateMediaAssetRequest) {
  const { data } = await apiClient.patch(`${BASE}/assets/${assetId}`, input);
  return data.data as MediaAssetRecord;
}

export async function deleteMediaAsset(assetId: string) {
  const { data } = await apiClient.delete(`${BASE}/assets/${assetId}`);
  return data.data as { id: string };
}

export async function listMediaFolders() {
  const { data } = await apiClient.get(`${BASE}/folders`);
  return data.data as MediaFolderRecord[];
}

export async function createMediaFolder(input: CreateMediaFolderRequest) {
  const { data } = await apiClient.post(`${BASE}/folders`, input);
  return data.data as MediaFolderRecord;
}

export async function deleteMediaFolder(folderId: string) {
  const { data } = await apiClient.delete(`${BASE}/folders/${folderId}`);
  return data.data as { id: string };
}
