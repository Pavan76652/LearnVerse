import type { MediaAssetRecord } from '@learnverse/types';
import { Badge, Button, LazyImage, Text } from '@learnverse/ui';
import {
  Eye,
  File,
  FileText,
  Film,
  Image as ImageIcon,
  RefreshCw,
  Trash2,
} from 'lucide-react';

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function KindIcon({ asset }: { asset: MediaAssetRecord }) {
  if (asset.kind === 'video' || asset.kind === 'animation') return <Film className="h-9 w-9" />;
  if (asset.kind === 'pdf') return <FileText className="h-9 w-9" />;
  if (['image', 'svg', 'icon'].includes(asset.kind)) return <ImageIcon className="h-9 w-9" />;
  return <File className="h-9 w-9" />;
}

export function MediaCard({
  asset,
  onPreview,
  onReplace,
  onDelete,
}: {
  asset: MediaAssetRecord;
  onPreview: () => void;
  onReplace: () => void;
  onDelete: () => void;
}) {
  const visual = ['image', 'svg', 'icon'].includes(asset.kind) ||
    (asset.kind === 'animation' && asset.mimeType.startsWith('image/'));
  return (
    <article className="group overflow-hidden rounded-xl border border-border/70 bg-surface shadow-lv-sm transition-all duration-normal hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lv-md">
      <button
        type="button"
        onClick={onPreview}
        className="lv-focus-ring block aspect-video w-full overflow-hidden bg-background-subtle"
        aria-label={`Preview ${asset.name}`}
      >
        {visual ? (
          <LazyImage
            src={asset.contentUrl}
            alt=""
            ratio="video"
            wrapperClassName="h-full"
            className="object-contain transition-transform duration-slow group-hover:scale-[1.03]"
          />
        ) : (
          <span className="flex h-full items-center justify-center text-foreground-muted">
            <KindIcon asset={asset} />
          </span>
        )}
      </button>
      <div className="space-y-3 p-3">
        <div className="min-w-0">
          <Text size="sm" className="truncate font-semibold" title={asset.name}>{asset.name}</Text>
          <div className="mt-1 flex items-center gap-2">
            <Badge variant="outline" className="capitalize">{asset.kind}</Badge>
            <Text size="caption" className="truncate text-foreground-muted">
              {formatBytes(asset.sizeBytes)}
            </Text>
          </div>
        </div>
        <div className="flex items-center justify-end gap-1 border-t border-border/60 pt-2">
          <Button variant="ghost" size="icon-sm" onClick={onPreview} aria-label={`Preview ${asset.name}`}>
            <Eye className="h-4 w-4" aria-hidden />
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={onReplace} aria-label={`Replace ${asset.name}`}>
            <RefreshCw className="h-4 w-4" aria-hidden />
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={onDelete} aria-label={`Delete ${asset.name}`}>
            <Trash2 className="h-4 w-4 text-error" aria-hidden />
          </Button>
        </div>
      </div>
    </article>
  );
}
