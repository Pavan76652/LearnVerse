import { Button } from '@learnverse/ui';
import type { PlaygroundFile } from '@learnverse/playground';
import { FilePlus, X } from 'lucide-react';

interface PlaygroundFileTabsProps {
  files: PlaygroundFile[];
  activeFileId: string;
  readOnly?: boolean;
  onSelect: (fileId: string) => void;
  onAdd: () => void;
  onClose: (fileId: string) => void;
}

export function PlaygroundFileTabs({
  files,
  activeFileId,
  readOnly,
  onSelect,
  onAdd,
  onClose,
}: PlaygroundFileTabsProps) {
  return (
    <div className="flex items-center gap-1 overflow-x-auto border-b border-border bg-background-subtle px-2 py-1">
      {files.map((file) => {
        const active = file.id === activeFileId;
        return (
          <div
            key={file.id}
            className={`group flex shrink-0 items-center gap-1 rounded-lv px-2 py-1 text-body-sm ${
              active ? 'bg-surface text-foreground shadow-lv' : 'text-foreground-muted hover:text-foreground'
            }`}
          >
            <button type="button" className="lv-focus-ring rounded-lv px-1" onClick={() => onSelect(file.id)}>
              {file.name}
            </button>
            {!readOnly && files.length > 1 ? (
              <button
                type="button"
                className="lv-focus-ring rounded-lv p-0.5 opacity-0 transition-opacity focus-visible:opacity-100 group-hover:opacity-100"
                onClick={() => onClose(file.id)}
                aria-label={`Close ${file.name}`}
              >
                <X className="h-3 w-3" />
              </button>
            ) : null}
          </div>
        );
      })}
      {!readOnly ? (
        <Button variant="ghost" size="icon-sm" onClick={onAdd} aria-label="Add file">
          <FilePlus className="h-4 w-4" />
        </Button>
      ) : null}
    </div>
  );
}
