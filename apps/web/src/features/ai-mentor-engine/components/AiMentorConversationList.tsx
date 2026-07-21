import { Button, cn } from '@learnverse/ui';
import { MessageSquare, Trash2 } from 'lucide-react';
import type { MentorUiConversation } from '../lib/mentor-ui-content';

function formatRelative(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}

export function AiMentorConversationList({
  conversations,
  activeId,
  onSelect,
  onDelete,
}: {
  conversations: MentorUiConversation[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  if (conversations.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
        <MessageSquare className="mb-3 h-8 w-8 text-foreground-muted" aria-hidden />
        <p className="text-body-sm font-medium">No conversations yet</p>
        <p className="mt-1 text-caption text-foreground-muted">
          Your recent chats will appear here.
        </p>
      </div>
    );
  }

  return (
    <ul className="flex flex-1 flex-col gap-1.5 overflow-y-auto px-3 py-3" aria-label="Recent conversations">
      {conversations.map((conversation) => {
        const active = conversation.id === activeId;
        return (
          <li key={conversation.id} className="group relative">
            <button
              type="button"
              onClick={() => onSelect(conversation.id)}
              className={cn(
                'w-full rounded-2xl border px-3.5 py-3 text-left transition',
                active
                  ? 'border-primary/40 bg-primary/10'
                  : 'border-transparent bg-background-subtle/50 hover:border-border hover:bg-background-subtle',
                'lv-focus-ring',
              )}
            >
              <span className="block truncate text-body-sm font-medium text-foreground">
                {conversation.title}
              </span>
              <span className="mt-0.5 flex items-center gap-2 text-caption text-foreground-muted">
                <span>{formatRelative(conversation.updatedAt)}</span>
                <span aria-hidden>·</span>
                <span>
                  {conversation.messages.length} message
                  {conversation.messages.length === 1 ? '' : 's'}
                </span>
              </span>
            </button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="absolute right-2 top-2 opacity-0 transition group-hover:opacity-100 focus:opacity-100"
              aria-label={`Delete ${conversation.title}`}
              onClick={(e) => {
                e.stopPropagation();
                onDelete(conversation.id);
              }}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </li>
        );
      })}
    </ul>
  );
}
