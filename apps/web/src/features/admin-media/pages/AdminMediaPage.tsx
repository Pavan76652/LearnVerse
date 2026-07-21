import { MEDIA_KINDS, type MediaAssetRecord, type MediaKind } from '@learnverse/types';
import {
  Badge,
  Button,
  EmptyState,
  Input,
  Modal,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  Pagination,
  Skeleton,
  Text,
  toast,
} from '@learnverse/ui';
import { Images, Plus, Search, Trash2, UploadCloud } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { getApiErrorMessage } from '../../../lib/api-client';
import { AdminPageHeader } from '../../admin-panel';
import { FolderSidebar } from '../components/FolderSidebar';
import { MediaCard } from '../components/MediaCard';
import { MediaPreviewModal } from '../components/MediaPreviewModal';
import { UploadMediaModal } from '../components/UploadMediaModal';
import { useMediaAssets, useMediaFolders, useMediaMutations } from '../hooks/use-media';

const PAGE_SIZE = 24;

export function AdminMediaPage() {
  const replaceInputRef = useRef<HTMLInputElement>(null);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [kind, setKind] = useState<MediaKind | ''>('');
  const [folder, setFolder] = useState<string | 'all' | 'root'>('all');
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [previewAsset, setPreviewAsset] = useState<MediaAssetRecord | null>(null);
  const [replaceTarget, setReplaceTarget] = useState<MediaAssetRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MediaAssetRecord | null>(null);
  const foldersQuery = useMediaFolders();
  const mutations = useMediaMutations();
  const assetsQuery = useMediaAssets({
    page,
    limit: PAGE_SIZE,
    ...(search ? { search } : {}),
    ...(kind ? { kind } : {}),
    ...(folder !== 'all' ? { folderId: folder } : {}),
  });

  useEffect(() => {
    const timeout = globalThis.setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => globalThis.clearTimeout(timeout);
  }, [searchInput]);

  const folders = foldersQuery.data ?? [];
  const assets = assetsQuery.data?.items ?? [];
  const run = async (action: () => Promise<unknown>, success: string) => {
    try {
      await action();
      toast.success(success);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
      throw error;
    }
  };

  return (
    <>
      <div className="space-y-6">
        <AdminPageHeader
          title="Media Manager"
          description="Organize and reuse every visual, video, document, and attachment from one library."
          actions={
            <>
              <Badge variant="outline">{assetsQuery.data?.total ?? 0} assets</Badge>
              <Button onClick={() => setUploadOpen(true)}>
                <UploadCloud className="h-4 w-4" /> Upload media
              </Button>
            </>
          }
        />

        <div className="grid gap-5 lg:grid-cols-[220px_minmax(0,1fr)]">
          <FolderSidebar
            folders={folders}
            selected={folder}
            busy={mutations.createFolder.isPending}
            onSelect={(next) => {
              setFolder(next);
              setPage(1);
            }}
            onCreate={(name) =>
              void run(() => mutations.createFolder.mutateAsync({ name }), 'Folder created')
                .catch(() => undefined)
            }
            onDelete={(target) =>
              void run(() => mutations.deleteFolder.mutateAsync(target.id), 'Folder deleted')
                .catch(() => undefined)
            }
          />

          <main className="min-w-0 space-y-4">
            <div className="flex flex-col gap-3 rounded-xl border border-border/70 bg-surface p-3 sm:flex-row">
              <div className="relative min-w-0 flex-1">
                <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-foreground-muted" aria-hidden />
                <Input
                  aria-label="Search media"
                  placeholder="Search files…"
                  className="pl-9"
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                />
              </div>
              <select
                aria-label="Filter by media type"
                value={kind}
                onChange={(event) => {
                  setKind(event.target.value as MediaKind | '');
                  setPage(1);
                }}
                className="lv-focus-ring h-10 rounded-lv border border-border bg-surface px-3 text-body-sm"
              >
                <option value="">All types</option>
                {MEDIA_KINDS.map((item) => (
                  <option key={item} value={item}>{item.replace('_', ' ')}</option>
                ))}
              </select>
            </div>

            {assetsQuery.isLoading ? (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {Array.from({ length: 8 }, (_, index) => (
                  <Skeleton key={index} className="aspect-[4/3] rounded-xl" />
                ))}
              </div>
            ) : assetsQuery.isError ? (
              <div className="rounded-xl border border-error/30 bg-error/5 p-8 text-center">
                <Text className="font-semibold">Media could not be loaded</Text>
                <Button className="mt-3" variant="outline" onClick={() => void assetsQuery.refetch()}>
                  Try again
                </Button>
              </div>
            ) : assets.length === 0 ? (
              <EmptyState
                icon={<Images className="h-8 w-8" />}
                title={search || kind ? 'No matching media' : 'Your media library is empty'}
                description={
                  search || kind
                    ? 'Try changing the search or media type filter.'
                    : 'Upload your first reusable asset or create a folder to get organized.'
                }
                action={
                  <Button onClick={() => setUploadOpen(true)}>
                    <Plus className="h-4 w-4" /> Upload media
                  </Button>
                }
              />
            ) : (
              <>
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                  {assets.map((asset) => (
                    <MediaCard
                      key={asset.id}
                      asset={asset}
                      onPreview={() => setPreviewAsset(asset)}
                      onReplace={() => {
                        setReplaceTarget(asset);
                        replaceInputRef.current?.click();
                      }}
                      onDelete={() => setDeleteTarget(asset)}
                    />
                  ))}
                </div>
                {(assetsQuery.data?.totalPages ?? 1) > 1 ? (
                  <Pagination
                    currentPage={page}
                    totalPages={assetsQuery.data?.totalPages ?? 1}
                    onPageChange={setPage}
                    className="justify-center pt-2"
                  />
                ) : null}
              </>
            )}
          </main>
        </div>
      </div>

      <UploadMediaModal
        open={uploadOpen}
        folders={folders}
        defaultFolderId={folder !== 'all' && folder !== 'root' ? folder : null}
        busy={mutations.upload.isPending}
        progress={uploadProgress}
        onClose={() => setUploadOpen(false)}
        onUpload={(input) => {
          setUploadProgress(0);
          void run(
            () =>
              mutations.upload.mutateAsync({
                ...input,
                onProgress: setUploadProgress,
              }),
            'Media uploaded',
          ).then(() => {
            setUploadOpen(false);
            setUploadProgress(0);
          }).catch(() => undefined);
        }}
      />

      <MediaPreviewModal
        asset={previewAsset}
        folders={folders}
        busy={mutations.update.isPending}
        onClose={() => setPreviewAsset(null)}
        onReplace={() => {
          if (!previewAsset) return;
          setReplaceTarget(previewAsset);
          replaceInputRef.current?.click();
        }}
        onSave={(input) => {
          if (!previewAsset) return;
          void run(
            () => mutations.update.mutateAsync({ assetId: previewAsset.id, ...input }),
            'Media details saved',
          ).then(() => setPreviewAsset((current) => current ? { ...current, ...input } : current))
            .catch(() => undefined);
        }}
      />

      <input
        ref={replaceInputRef}
        type="file"
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (!file || !replaceTarget) return;
          setUploadProgress(0);
          void run(
            () =>
              mutations.replace.mutateAsync({
                assetId: replaceTarget.id,
                file,
                kind: replaceTarget.kind,
                onProgress: setUploadProgress,
              }),
            'Media replaced',
          ).then(() => {
            setReplaceTarget(null);
            setPreviewAsset(null);
          }).catch(() => undefined);
          event.target.value = '';
        }}
      />

      <Modal open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <ModalContent>
          <ModalHeader>
            <ModalTitle>Delete media?</ModalTitle>
            <ModalDescription>
              This removes “{deleteTarget?.name}” from the library. Existing direct links may stop working.
            </ModalDescription>
          </ModalHeader>
          <ModalFooter>
            <Button variant="ghost" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button
              variant="danger"
              isLoading={mutations.remove.isPending}
              onClick={() => {
                if (!deleteTarget) return;
                void run(() => mutations.remove.mutateAsync(deleteTarget.id), 'Media deleted')
                  .then(() => setDeleteTarget(null))
                  .catch(() => undefined);
              }}
            >
              <Trash2 className="h-4 w-4" /> Delete
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}
