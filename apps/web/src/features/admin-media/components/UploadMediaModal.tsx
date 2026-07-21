import { MEDIA_KINDS, type MediaFolderRecord, type MediaKind } from '@learnverse/types';
import {
  Button,
  Input,
  Modal,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  Text,
  cn,
} from '@learnverse/ui';
import { FileUp, UploadCloud } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

const KIND_LABELS: Record<MediaKind, string> = {
  image: 'Image',
  svg: 'SVG',
  animation: 'Animation',
  video: 'Video',
  icon: 'Icon',
  pdf: 'PDF',
  attachment: 'Attachment',
};

export function inferMediaKind(file: File): MediaKind {
  const extension = file.name.split('.').pop()?.toLowerCase();
  if (file.type === 'image/svg+xml') return 'svg';
  if (file.type === 'image/gif' || extension === 'json') return 'animation';
  if (file.type.startsWith('image/')) return 'image';
  if (file.type.startsWith('video/')) return 'video';
  if (file.type === 'application/pdf') return 'pdf';
  return 'attachment';
}

export function UploadMediaModal({
  open,
  folders,
  defaultFolderId,
  busy,
  progress,
  onClose,
  onUpload,
}: {
  open: boolean;
  folders: MediaFolderRecord[];
  defaultFolderId?: string | null;
  busy?: boolean;
  progress: number;
  onClose: () => void;
  onUpload: (input: { file: File; kind: MediaKind; folderId: string | null; name?: string }) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [kind, setKind] = useState<MediaKind>('image');
  const [name, setName] = useState('');
  const [folderId, setFolderId] = useState('');
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (open) setFolderId(defaultFolderId ?? '');
    else {
      setFile(null);
      setName('');
    }
  }, [defaultFolderId, open]);

  const chooseFile = (next: File | undefined) => {
    if (!next) return;
    setFile(next);
    setKind(inferMediaKind(next));
    setName(next.name.replace(/\.[^.]+$/, ''));
  };

  return (
    <Modal open={open} onOpenChange={(next) => !next && !busy && onClose()}>
      <ModalContent>
        <ModalHeader>
          <ModalTitle>Upload media</ModalTitle>
          <ModalDescription>
            Add reusable images, SVGs, animations, videos, icons, PDFs, or attachments.
          </ModalDescription>
        </ModalHeader>
        <div className="space-y-4">
          <input
            ref={inputRef}
            type="file"
            className="sr-only"
            onChange={(event) => chooseFile(event.target.files?.[0])}
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            onDragEnter={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragOver={(event) => event.preventDefault()}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);
              chooseFile(event.dataTransfer.files[0]);
            }}
            className={cn(
              'lv-focus-ring flex min-h-48 w-full flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-colors',
              dragging ? 'border-primary bg-primary/8' : 'border-border bg-background-subtle/40 hover:border-primary/50',
            )}
          >
            {file ? <FileUp className="h-9 w-9 text-primary" /> : <UploadCloud className="h-9 w-9 text-foreground-muted" />}
            <Text className="mt-3 font-semibold">{file?.name ?? 'Drop a file here'}</Text>
            <Text size="sm" className="mt-1 text-foreground-muted">
              {file ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : 'or click to browse'}
            </Text>
          </button>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              id="media-upload-name"
              label="Display name"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
            <label className="space-y-1.5">
              <Text size="sm" className="font-medium">Media type</Text>
              <select
                value={kind}
                onChange={(event) => setKind(event.target.value as MediaKind)}
                className="lv-focus-ring h-10 w-full rounded-lv border border-border bg-surface px-3 text-body-sm"
              >
                {MEDIA_KINDS.map((item) => <option key={item} value={item}>{KIND_LABELS[item]}</option>)}
              </select>
            </label>
          </div>
          <label className="block space-y-1.5">
            <Text size="sm" className="font-medium">Folder</Text>
            <select
              value={folderId}
              onChange={(event) => setFolderId(event.target.value)}
              className="lv-focus-ring h-10 w-full rounded-lv border border-border bg-surface px-3 text-body-sm"
            >
              <option value="">Root</option>
              {folders.map((folder) => <option key={folder.id} value={folder.id}>{folder.name}</option>)}
            </select>
          </label>
          {busy ? (
            <div aria-live="polite">
              <div className="mb-1 flex justify-between text-caption text-foreground-muted">
                <span>Uploading</span><span>{progress}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-background-subtle">
                <div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${progress}%` }} />
              </div>
            </div>
          ) : null}
        </div>
        <ModalFooter>
          <Button variant="ghost" disabled={busy} onClick={onClose}>Cancel</Button>
          <Button
            isLoading={busy}
            disabled={!file || !name.trim()}
            onClick={() => file && onUpload({ file, kind, folderId: folderId || null, name: name.trim() })}
          >
            Upload
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
