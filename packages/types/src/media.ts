export const MEDIA_KINDS = [
  'image',
  'svg',
  'animation',
  'video',
  'icon',
  'pdf',
  'attachment',
] as const;

export type MediaKind = (typeof MEDIA_KINDS)[number];

export interface MediaFolderRecord {
  id: string;
  name: string;
  parentId: string | null;
  assetCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface MediaAssetRecord {
  id: string;
  name: string;
  originalFilename: string;
  kind: MediaKind;
  mimeType: string;
  extension: string;
  sizeBytes: number;
  folderId: string | null;
  contentUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface MediaAssetListResult {
  items: MediaAssetRecord[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface MediaAssetListQuery {
  page?: number;
  limit?: number;
  search?: string;
  kind?: MediaKind;
  folderId?: string | 'root';
}

export interface CreateMediaFolderRequest {
  name: string;
  parentId?: string | null;
}

export interface UpdateMediaFolderRequest {
  name?: string;
  parentId?: string | null;
}

export interface UpdateMediaAssetRequest {
  name?: string;
  folderId?: string | null;
}
