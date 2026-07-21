import type { MediaFolderRecord } from '@learnverse/types';
import { Button, Input, Text, cn } from '@learnverse/ui';
import { Folder, FolderOpen, Images, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

export function FolderSidebar({
  folders,
  selected,
  busy,
  onSelect,
  onCreate,
  onDelete,
}: {
  folders: MediaFolderRecord[];
  selected: string | 'all' | 'root';
  busy?: boolean;
  onSelect: (folderId: string | 'all' | 'root') => void;
  onCreate: (name: string) => void;
  onDelete: (folder: MediaFolderRecord) => void;
}) {
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const itemClass = (active: boolean) =>
    cn(
      'lv-focus-ring flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-body-sm transition-colors',
      active ? 'bg-primary/10 font-semibold text-primary' : 'text-foreground-secondary hover:bg-background-subtle',
    );
  return (
    <aside className="rounded-xl border border-border/70 bg-surface p-3 lg:sticky lg:top-28 lg:h-fit">
      <div className="mb-2 flex items-center justify-between px-1">
        <Text size="sm" className="font-semibold">Folders</Text>
        <Button variant="ghost" size="icon-sm" onClick={() => setCreating(true)} aria-label="Create folder">
          <Plus className="h-4 w-4" aria-hidden />
        </Button>
      </div>
      <nav className="space-y-1" aria-label="Media folders">
        <button type="button" className={itemClass(selected === 'all')} onClick={() => onSelect('all')}>
          <Images className="h-4 w-4" aria-hidden /> All media
        </button>
        <button type="button" className={itemClass(selected === 'root')} onClick={() => onSelect('root')}>
          <FolderOpen className="h-4 w-4" aria-hidden /> Root
        </button>
        {folders.map((folder) => (
          <div key={folder.id} className="group flex items-center">
            <button
              type="button"
              className={cn(itemClass(selected === folder.id), 'min-w-0 flex-1')}
              onClick={() => onSelect(folder.id)}
            >
              <Folder className="h-4 w-4 shrink-0" aria-hidden />
              <span className="min-w-0 flex-1 truncate">{folder.name}</span>
              <span className="text-caption text-foreground-muted">{folder.assetCount}</span>
            </button>
            <Button
              variant="ghost"
              size="icon-sm"
              className="opacity-0 group-hover:opacity-100 group-focus-within:opacity-100"
              onClick={() => onDelete(folder)}
              aria-label={`Delete folder ${folder.name}`}
            >
              <Trash2 className="h-3.5 w-3.5 text-error" aria-hidden />
            </Button>
          </div>
        ))}
      </nav>
      {creating ? (
        <div className="mt-3 space-y-2 border-t border-border pt-3">
          <Input
            id="new-media-folder"
            label="Folder name"
            autoFocus
            value={name}
            onChange={(event) => setName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && name.trim()) {
                onCreate(name.trim());
                setName('');
                setCreating(false);
              }
            }}
          />
          <div className="flex gap-2">
            <Button
              size="sm"
              isLoading={busy}
              disabled={!name.trim()}
              onClick={() => {
                onCreate(name.trim());
                setName('');
                setCreating(false);
              }}
            >
              Create
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setCreating(false)}>Cancel</Button>
          </div>
        </div>
      ) : null}
    </aside>
  );
}
