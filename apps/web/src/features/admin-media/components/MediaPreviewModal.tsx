import type { MediaAssetRecord, MediaFolderRecord } from '@learnverse/types';
import {
  Badge,
  Button,
  Input,
  LazyImage,
  Modal,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  Text,
} from '@learnverse/ui';
import { Download, RefreshCw, Save } from 'lucide-react';
import { useEffect, useState } from 'react';

function Preview({ asset }: { asset: MediaAssetRecord }) {
  const imageLike = ['image', 'svg', 'icon'].includes(asset.kind) ||
    (asset.kind === 'animation' && asset.mimeType.startsWith('image/'));
  if (imageLike) {
    return (
      <LazyImage
        src={asset.contentUrl}
        alt={asset.name}
        ratio="video"
        wrapperClassName="max-h-[55vh] rounded-xl"
        className="object-contain"
      />
    );
  }
  if (asset.kind === 'video') {
    return (
      <video
        controls
        preload="metadata"
        className="max-h-[55vh] w-full rounded-xl bg-black"
        src={asset.contentUrl}
      >
        Your browser does not support video preview.
      </video>
    );
  }
  if (asset.kind === 'pdf') {
    return (
      <iframe
        src={asset.contentUrl}
        title={`${asset.name} PDF preview`}
        loading="lazy"
        className="h-[55vh] w-full rounded-xl border border-border bg-white"
      />
    );
  }
  return (
    <div className="flex min-h-52 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-background-subtle p-8 text-center">
      <Text className="font-semibold">Preview unavailable</Text>
      <Text size="sm" className="mt-1 text-foreground-muted">
        Download this attachment to inspect its contents.
      </Text>
    </div>
  );
}

export function MediaPreviewModal({
  asset,
  folders,
  busy,
  onClose,
  onSave,
  onReplace,
}: {
  asset: MediaAssetRecord | null;
  folders: MediaFolderRecord[];
  busy?: boolean;
  onClose: () => void;
  onSave: (input: { name: string; folderId: string | null }) => void;
  onReplace: () => void;
}) {
  const [name, setName] = useState('');
  const [folderId, setFolderId] = useState('');
  useEffect(() => {
    setName(asset?.name ?? '');
    setFolderId(asset?.folderId ?? '');
  }, [asset]);
  return (
    <Modal open={Boolean(asset)} onOpenChange={(open) => !open && onClose()}>
      <ModalContent className="max-w-4xl">
        {asset ? (
          <>
            <ModalHeader>
              <div className="flex flex-wrap items-center gap-2">
                <ModalTitle className="min-w-0 truncate">{asset.name}</ModalTitle>
                <Badge variant="outline" className="capitalize">{asset.kind}</Badge>
              </div>
            </ModalHeader>
            <div className="space-y-4">
              <Preview asset={asset} />
              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  id="media-preview-name"
                  label="Display name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                />
                <label className="space-y-1.5">
                  <Text size="sm" className="font-medium">Folder</Text>
                  <select
                    value={folderId}
                    onChange={(event) => setFolderId(event.target.value)}
                    className="lv-focus-ring h-10 w-full rounded-lv border border-border bg-surface px-3 text-body-sm"
                  >
                    <option value="">Root</option>
                    {folders.map((folder) => (
                      <option key={folder.id} value={folder.id}>{folder.name}</option>
                    ))}
                  </select>
                </label>
              </div>
              <Text size="caption" className="break-all text-foreground-muted">
                Original file: {asset.originalFilename} · {asset.mimeType}
              </Text>
            </div>
            <ModalFooter>
              <a
                href={asset.contentUrl}
                download={asset.originalFilename}
                className="lv-focus-ring inline-flex h-10 items-center gap-2 rounded-lv border border-border px-4 text-body-sm font-medium"
              >
                <Download className="h-4 w-4" /> Download
              </a>
              <Button variant="outline" onClick={onReplace}>
                <RefreshCw className="h-4 w-4" /> Replace
              </Button>
              <Button
                isLoading={busy}
                disabled={!name.trim()}
                onClick={() => onSave({ name: name.trim(), folderId: folderId || null })}
              >
                <Save className="h-4 w-4" /> Save
              </Button>
            </ModalFooter>
          </>
        ) : null}
      </ModalContent>
    </Modal>
  );
}
